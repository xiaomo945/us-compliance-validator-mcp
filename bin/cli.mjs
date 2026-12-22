#!/usr/bin/env node
/**
 * Zero-config npx CLI for us-compliance-validator-mcp (IFTA 58, OSHA ITA, SSA EFW2).
 * Free local scan prints compliance findings; --license-key=<CREEM_KEY> unlocks
 * CI/CD auto-blocking (--ci-fail), SARIF 2.1.0 export (--sarif), and JSON export (--json)
 * via live #149 Creem Native License Key verification.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintEfw2Layout } from '../src/efw2LayoutLint.mjs';
import { computeIfta58Audit } from '../src/ifta58Calc.mjs';
import { checkOshaItaAudit } from '../src/oshaItaCheck.mjs';

export const GATEWAY_VERIFY_URL =
  'https://us-compliance-mcp-gateway.f76560453.workers.dev/mcp';
export const PRO_CHECKOUT_URL =
  'https://www.creem.io/product/prod_5q76PjZzgj7HH57uPN5jyT';

export function parseCliArgs(argv) {
  const positional = [];
  const flags = {
    licenseKey: process.env.US_COMPLIANCE_LICENSE_KEY || '',
    demo: false,
    json: false,
    ciFail: false,
    sarif: '',
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') flags.help = true;
    else if (arg === '-v' || arg === '--version') flags.version = true;
    else if (arg === '--demo') flags.demo = true;
    else if (arg === '--json') flags.json = true;
    else if (arg === '--ci-fail') flags.ciFail = true;
    else if (arg.startsWith('--license-key=')) flags.licenseKey = arg.slice('--license-key='.length).trim();
    else if (arg === '--license-key' && argv[i + 1]) flags.licenseKey = String(argv[++i]).trim();
    else if (arg.startsWith('--sarif=')) flags.sarif = arg.slice('--sarif='.length).trim();
    else if (arg === '--sarif') flags.sarif = argv[i + 1] && !argv[i + 1].startsWith('-') ? argv[++i] : 'us-compliance.sarif.json';
    else if (!arg.startsWith('-')) positional.push(arg);
  }
  return { command: positional[0] || 'help', target: positional[1] || '', flags };
}

export async function verifyCreemLicenseKey(
  licenseKey,
  { gatewayUrl = GATEWAY_VERIFY_URL, fetchImpl = fetch } = {},
) {
  const key = String(licenseKey || '').trim();
  if (!key) return { valid: false, reason: 'EMPTY_KEY' };
  try {
    const res = await fetchImpl(gatewayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });
    if (res.status === 200) {
      return { valid: true, tier: res.headers.get('x-plan-tier') || 'pro' };
    }
    const errBody = await res.json().catch(() => ({}));
    return { valid: false, reason: errBody?.error || `HTTP_${res.status}` };
  } catch (err) {
    return { valid: false, reason: `NETWORK_ERROR:${err.message}` };
  }
}

function getDemoPayload(command) {
  if (command === 'ifta') {
    return {
      legs: [
        { code: 'OR', miles: 500, taxPaidGallons: 0 },
        { code: 'KY', miles: 500, taxPaidGallons: 100 },
        { code: 'CA', miles: 500, taxPaidGallons: 150 },
      ],
    };
  }
  if (command === 'osha') {
    return {
      naicsCode: '236220',
      annualAvgEmployees: 120,
      totalHoursWorked: 240000,
      incidents: [{ caseNumber: 'DEMO-101', dafwDays: 140, djtrDays: 80 }],
    };
  }
  return {
    taxYear: '2026',
    lines: ['RA000000000DEMO_SHORT_HEADER'],
  };
}

export async function runCli(argv, { fetchImpl = fetch, stdout = console.log, stderr = console.error } = {}) {
  const { command, target, flags } = parseCliArgs(argv);

  if (flags.version) {
    stdout('us-compliance-cli v1.1.0');
    return 0;
  }

  if (flags.help || !['ifta', 'osha', 'efw2'].includes(command)) {
    stdout(`us-compliance-cli v1.1.0 - Zero-PII US Compliance CLI (IFTA 58, OSHA ITA, SSA EFW2)

Usage:
  npx -y github:xiaomo945/us-compliance-validator-mcp ifta <file.json|--demo> [options]
  npx -y github:xiaomo945/us-compliance-validator-mcp osha <file.json|--demo> [options]
  npx -y github:xiaomo945/us-compliance-validator-mcp efw2 <file.txt|--demo> [options]

Options:
  --demo                    Run built-in de-identified sample payload
  --license-key=<KEY>       Creem Pro License Key (unlocks --ci-fail, --sarif, --json)
  --ci-fail                 [Pro] Exit with code 1 when compliance or PII issues are found
  --sarif [file]            [Pro] Write SARIF 2.1.0 JSON report
  --json                    [Pro] Print full machine-readable JSON audit report
`);
    return 0;
  }

  let isPro = false;
  let proTier = '';
  const requestedPro = Boolean(flags.ciFail || flags.sarif || flags.json);

  if (flags.licenseKey) {
    const ver = await verifyCreemLicenseKey(flags.licenseKey, { fetchImpl });
    if (ver.valid) {
      isPro = true;
      proTier = ver.tier;
    } else {
      stderr(`[us-compliance-cli] License key rejected (${ver.reason}). Running in Free mode.`);
    }
  }

  let payload;
  if (flags.demo || !target) {
    payload = getDemoPayload(command);
  } else {
    const raw = fs.readFileSync(path.resolve(target), 'utf8');
    if (command === 'efw2' && !raw.trim().startsWith('{')) {
      payload = { taxYear: '2026', lines: raw.split(/\r?\n/).filter((l) => l.length > 0) };
    } else {
      payload = JSON.parse(raw);
    }
  }

  const result =
    command === 'ifta'
      ? computeIfta58Audit(payload)
      : command === 'osha'
        ? checkOshaItaAudit(payload)
        : lintEfw2Layout(payload);

  const issues = Array.isArray(result.issues) ? result.issues : [];

  if (isPro && flags.sarif) {
    const sarif = {
      version: '2.1.0',
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      runs: [
        {
          tool: { driver: { name: 'us-compliance-cli', version: '1.1.0' } },
          results: issues.map((msg, i) => ({
            ruleId: `${command.toUpperCase()}_ISSUE_${i + 1}`,
            level: result.ok ? 'note' : 'error',
            message: { text: msg },
          })),
        },
      ],
    };
    fs.writeFileSync(path.resolve(flags.sarif), JSON.stringify(sarif, null, 2), 'utf8');
  }

  if (isPro && flags.json) {
    stdout(JSON.stringify({ tier: proTier, ...result }, null, 2));
  } else {
    stdout(`\n[us-compliance-cli] Mode: ${result.mode} | Verdict: ${result.verdict}${isPro ? ` [PRO:${proTier}]` : ' [FREE]'}`);
    if (result.summary) {
      stdout(`  Summary: ${JSON.stringify(result.summary)}`);
    }
    if (issues.length === 0) {
      stdout('  Zero compliance or schema issues detected.');
    } else {
      for (const msg of issues.slice(0, isPro ? issues.length : 8)) {
        stdout(`  - ${msg}`);
      }
    }
    if (!isPro) {
      if (requestedPro) {
        stdout('  Note: --ci-fail, --sarif, and --json require an active Pro License Key.');
      }
      stdout(`Want CI/CD auto-blocking, SARIF export & team quota? Get a Pro License ($49/mo) -> ${PRO_CHECKOUT_URL}`);
    }
  }

  return isPro && flags.ciFail && !result.ok ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const code = await runCli(process.argv.slice(2));
  process.exit(code);
}
