import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { lintEfw2Layout, LOCAL_EFW2_TOOL_URL } from '../src/efw2LayoutLint.mjs';
import { computeIfta58Audit, IFTA_58_JURISDICTIONS } from '../src/ifta58Calc.mjs';
import { runComplianceActor } from '../src/main.mjs';
import { handleMcpJsonRpc } from '../src/mcpServer.mjs';
import { checkOshaItaAudit, OSHA_ITA_30_COLUMNS } from '../src/oshaItaCheck.mjs';
import { createPpeBilling } from '../src/ppeBilling.mjs';

test('IFTA 58-jurisdiction table covers 48 US + 10 CA, retains OR denominator, flags <4.00 MPG', () => {
  assert.equal(IFTA_58_JURISDICTIONS.length, 58);

  const normal = computeIfta58Audit({
    legs: [
      { code: 'OH', miles: 6000, taxPaidGallons: 1000 },
      { code: 'KY', miles: 3000, taxPaidGallons: 400 },
      { code: 'OR', miles: 3000, taxPaidGallons: 600 },
    ],
  });
  assert.equal(normal.ok, true);
  assert.equal(normal.summary.totalFleetMiles, 12000);
  assert.equal(normal.summary.oregonMilesRetainedInDenominator, 3000);
  assert.equal(normal.summary.effectiveFleetMpg, 6);
  const orRow = normal.breakdown.find((b) => b.code === 'OR');
  assert.equal(orRow.taxableGallons, 0);
  const kyRow = normal.breakdown.find((b) => b.code === 'KY');
  assert.ok(kyRow.surchargeUsd > 0);

  const lowMpg = computeIfta58Audit({
    legs: [{ code: 'PA', miles: 3500, taxPaidGallons: 1000 }],
  });
  assert.equal(lowMpg.verdict, 'AUDIT_RISK_P530');
  assert.equal(lowMpg.summary.p530Sub4MpgRisk, true);
});

test('OSHA ITA check enforces 180-day Col K+L cap, computes TRIR/DART/LTIR, validates 30 cols & App B', () => {
  const res = checkOshaItaAudit({
    naicsCode: '332710',
    annualAvgEmployees: 142,
    totalHoursWorked: 284000,
    headers: OSHA_ITA_30_COLUMNS,
    incidents: [
      { caseNumber: '26-001', outcomeCode: 2, dafwDays: 135, djtrDays: 70, narrative: 'CNC operator shoulder strain during setup.' },
      { caseNumber: '26-002', outcomeCode: 3, dafwDays: 0, djtrDays: 6, narrative: 'Minor laceration on assembly table.' },
      { caseNumber: '26-003', outcomeCode: 4, dafwDays: 0, djtrDays: 0, narrative: 'Dermatitis flare from coolant splash.' },
    ],
  });
  assert.equal(res.ok, true);
  assert.equal(res.summary.itaFilingTier, 'ITA_APPENDIX_B_300A_300_301');
  assert.equal(res.summary.cap180TriggeredCases, 1);
  assert.equal(res.auditedCases[0].cappedDafwDays + res.auditedCases[0].cappedDjtrDays, 180);
  assert.equal(res.summary.trir, 2.11);
  assert.equal(res.summary.dartRate, 1.41);
  assert.equal(res.summary.ltir, 0.7);
});

test('EFW2 linter validates exact 512-byte placeholder RW and actively rejects suspected real SSNs', () => {
  const goodRw = ('RW' + '000000000' + 'JOHN      ').padEnd(512, ' ');
  const badLen = ('RW' + '000000000').padEnd(511, ' ');
  const okRes = lintEfw2Layout({ taxYear: '2026', lines: [goodRw] });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.verdict, 'PASS');

  const lenRes = lintEfw2Layout({ taxYear: '2026', lines: [badLen] });
  assert.equal(lenRes.ok, false);
  assert.equal(lenRes.verdict, 'LAYOUT_ERROR');

  const fakeRealSsnLine = ('RW' + '412587391' + 'REALWORKER').padEnd(512, ' ');
  const piiRes = lintEfw2Layout({ taxYear: '2026', lines: [fakeRealSsnLine] });
  assert.equal(piiRes.ok, false);
  assert.equal(piiRes.verdict, 'REJECTED_PII_DETECTED');
  assert.equal(piiRes.localBrowserToolUrl, LOCAL_EFW2_TOOL_URL);
  assert.ok(!JSON.stringify(piiRes).includes('412587391'));
});

test('PPE Actor.charge() & eventChargeLimitReached circuit breaker halts batch runs accurately', async () => {
  const calls = [];
  const mockSdk = {
    async init() {},
    async pushData() {},
    async setValue() {},
    async exit() {},
    async charge({ eventName, count }) {
      calls.push({ eventName, count });
      if (eventName === 'osha-ita-check') {
        return { eventChargeLimitReached: true, chargedCount: 1 };
      }
      return { eventChargeLimitReached: false, chargedCount: count };
    },
  };

  const tmpStorage = fs.mkdtempSync(path.resolve('.tmp-test-ppe-'));
  try {
    const out = await runComplianceActor({
      storageDir: tmpStorage,
      actorSdk: mockSdk,
      input: {
        mode: 'batch_all',
        iftaPayload: { legs: [{ code: 'OH', miles: 1000, taxPaidGallons: 200 }] },
        oshaPayload: { naicsCode: '332710', annualAvgEmployees: 120, totalHoursWorked: 200000, incidents: [] },
        efw2Payload: { lines: [('RW' + '000000000').padEnd(512, ' ')] },
      },
    });
    assert.deepEqual(calls.map((c) => c.eventName), ['actor-start', 'ifta-58-calc', 'osha-ita-check']);
    assert.equal(out.results.length, 1);
    assert.equal(out.ppeSummary.haltedByChargeLimit, true);
    assert.equal(out.ppeSummary.totalEstimatedUsd, 0.0105);
  } finally {
    fs.rmSync(tmpStorage, { recursive: true, force: true });
  }
});

test('MCP JSON-RPC initialize, tools/list, and billed tools/call execute cleanly', async () => {
  const billed = [];
  const billing = createPpeBilling({
    actorSdk: {
      async charge({ eventName, count }) {
        billed.push(eventName);
        return { eventChargeLimitReached: false, chargedCount: count };
      },
    },
  });

  const initRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 1, method: 'initialize' }, { ppeBilling: billing });
  assert.equal(initRes.result.serverInfo.name, 'us-compliance-schema-mcp-actor');

  const listRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, { ppeBilling: billing });
  assert.deepEqual(listRes.result.tools.map((t) => t.name), ['ifta-58-calc', 'osha-ita-check', 'efw2-layout-lint']);

  const callRes = await handleMcpJsonRpc({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'ifta-58-calc',
      arguments: { legs: [{ code: 'VA', miles: 1200, taxPaidGallons: 200 }] },
    },
  }, { ppeBilling: billing });
  assert.equal(callRes.result.isError, false);
  const parsed = JSON.parse(callRes.result.content[0].text);
  assert.equal(parsed.summary.effectiveFleetMpg, 6);
  assert.deepEqual(billed, ['ifta-58-calc']);
});
