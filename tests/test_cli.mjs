import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../bin/cli.mjs';

test('us-compliance-cli runs free IFTA & EFW2 checks locally and prints Creem upgrade line', async () => {
  const out = [];
  const code = await runCli(['efw2', '--demo', '--ci-fail'], {
    stdout: (m) => out.push(String(m)),
    stderr: () => {},
  });
  // Free mode does not fail CI and prints Creem Pro link
  assert.equal(code, 0);
  const text = out.join('\n');
  assert.match(text, /LAYOUT_ERROR/);
  assert.match(text, /https:\/\/www\.creem\.io\/product\/prod_5q76PjZzgj7HH57uPN5jyT/);
});

test('us-compliance-cli unlocks --ci-fail and --sarif with valid Creem Pro License Key via #149', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uscomp-cli-'));
  const sarifPath = path.join(tmpDir, 'out.sarif.json');
  const out = [];
  const mockFetch = async (url, init) => {
    assert.ok(String(url).includes('us-compliance-mcp-gateway'));
    assert.equal(init.headers.authorization, 'Bearer CREEM-USCOMP-PRO');
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { tools: [] } }), {
      status: 200,
      headers: { 'content-type': 'application/json', 'x-plan-tier': 'pro' },
    });
  };

  const code = await runCli(
    ['efw2', '--demo', '--license-key=CREEM-USCOMP-PRO', '--ci-fail', `--sarif=${sarifPath}`],
    {
      fetchImpl: mockFetch,
      stdout: (m) => out.push(String(m)),
      stderr: () => {},
    },
  );
  assert.equal(code, 1);
  assert.ok(fs.existsSync(sarifPath));
  const sarif = JSON.parse(fs.readFileSync(sarifPath, 'utf8'));
  assert.equal(sarif.version, '2.1.0');
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
