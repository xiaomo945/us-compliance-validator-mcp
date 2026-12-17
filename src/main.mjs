import fs from 'node:fs';
import path from 'node:path';
import { lintEfw2Layout } from './efw2LayoutLint.mjs';
import { computeIfta58Audit } from './ifta58Calc.mjs';
import { createMcpHttpServer, startMcpStdioServer } from './mcpServer.mjs';
import { checkOshaItaAudit } from './oshaItaCheck.mjs';
import { createPpeBilling, resolveApifySdk } from './ppeBilling.mjs';

export async function runComplianceActor({ input, storageDir = path.resolve('storage'), actorSdk = undefined } = {}) {
  const sdk = await resolveApifySdk(actorSdk);
  if (sdk && typeof sdk.init === 'function') {
    await sdk.init();
  }

  const ppe = createPpeBilling({ actorSdk: sdk });
  await ppe.charge('actor-start', 1);

  if (process.argv.includes('--mcp-stdio')) {
    startMcpStdioServer({ ppeBilling: ppe });
    return { mcpStdioActive: true };
  }

  if (process.env.APIFY_META_ORIGIN === 'STANDBY') {
    const port = Number(process.env.ACTOR_STANDBY_PORT || process.env.APIFY_ACTOR_STANDBY_PORT || 8080);
    const server = createMcpHttpServer({ ppeBilling: ppe });
    await new Promise((resolve) => server.listen(port, resolve));
    return { mcpStandbyPort: port };
  }

  let payload = input;
  if (!payload && sdk && typeof sdk.getInput === 'function') {
    payload = await sdk.getInput();
  }
  if (!payload) {
    const cliArg = process.argv[2];
    if (cliArg && cliArg.trim().startsWith('{')) {
      payload = JSON.parse(cliArg);
    } else {
      const inputPath = path.join(storageDir, 'key_value_stores', 'default', 'INPUT.json');
      payload = fs.existsSync(inputPath)
        ? JSON.parse(fs.readFileSync(inputPath, 'utf8'))
        : {
            mode: 'ifta-58-calc',
            iftaPayload: {
              legs: [
                { code: 'OH', miles: 8400, taxPaidGallons: 1400 },
                { code: 'KY', miles: 4200, taxPaidGallons: 500 },
                { code: 'OR', miles: 2400, taxPaidGallons: 380 },
              ],
            },
          };
    }
  }

  const mode = payload.mode || 'ifta-58-calc';
  const results = [];

  async function runOne(eventName, fn, arg) {
    const charge = await ppe.charge(eventName, 1);
    if (charge.eventChargeLimitReached) return;
    results.push(fn(arg));
  }

  if (!ppe.isLimitReached()) {
    if (mode === 'batch_all') {
      if (payload.iftaPayload) await runOne('ifta-58-calc', computeIfta58Audit, payload.iftaPayload);
      if (!ppe.isLimitReached() && payload.oshaPayload) await runOne('osha-ita-check', checkOshaItaAudit, payload.oshaPayload);
      if (!ppe.isLimitReached() && payload.efw2Payload) await runOne('efw2-layout-lint', lintEfw2Layout, payload.efw2Payload);
    } else if (mode === 'ifta-58-calc') {
      await runOne('ifta-58-calc', computeIfta58Audit, payload.iftaPayload || payload);
    } else if (mode === 'osha-ita-check') {
      await runOne('osha-ita-check', checkOshaItaAudit, payload.oshaPayload || payload);
    } else if (mode === 'efw2-layout-lint') {
      await runOne('efw2-layout-lint', lintEfw2Layout, payload.efw2Payload || payload);
    }
  }

  const ppeSummary = ppe.getSummary();

  if (sdk && typeof sdk.pushData === 'function') {
    if (results.length > 0) await sdk.pushData(results);
    if (typeof sdk.setValue === 'function') await sdk.setValue('PPE_SUMMARY', ppeSummary);
    if (typeof sdk.exit === 'function') await sdk.exit();
  }

  const datasetDir = path.join(storageDir, 'datasets', 'default');
  const kvsDir = path.join(storageDir, 'key_value_stores', 'default');
  fs.mkdirSync(datasetDir, { recursive: true });
  fs.mkdirSync(kvsDir, { recursive: true });
  results.forEach((row, idx) => {
    fs.writeFileSync(path.join(datasetDir, `${String(idx + 1).padStart(9, '0')}.json`), JSON.stringify(row, null, 2), 'utf8');
  });
  fs.writeFileSync(path.join(kvsDir, 'PPE_SUMMARY.json'), JSON.stringify(ppeSummary, null, 2), 'utf8');

  return { results, ppeSummary };
}

const isEntry =
  process.argv[1] &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('main.mjs'));

if (isEntry) {
  const out = await runComplianceActor();
  if (out?.results) {
    console.log(JSON.stringify(out, null, 2));
  }
}
