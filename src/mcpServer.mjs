import http from 'node:http';
import readline from 'node:readline';
import { lintEfw2Layout } from './efw2LayoutLint.mjs';
import { computeIfta58Audit } from './ifta58Calc.mjs';
import { checkOshaItaAudit } from './oshaItaCheck.mjs';

export const MCP_TOOLS = [
  {
    name: 'ifta-58-calc',
    description: 'Compute deterministic 58-jurisdiction North America IFTA diesel fuel tax, KY/VA surcharges, Oregon MPG denominator retention, and Sec. P530 <4.00 MPG risk alerts (Zero-PII).',
    inputSchema: {
      type: 'object',
      properties: {
        fleetAvgMpg: { type: 'number' },
        legs: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              miles: { type: 'number' },
              taxPaidGallons: { type: 'number' },
            },
            required: ['code', 'miles'],
          },
        },
      },
      required: ['legs'],
    },
  },
  {
    name: 'osha-ita-check',
    description: 'Compute 29 CFR 1904 TRIR, DART, LTIR, enforce combined 180-day Col. K+L cap, validate 30-column ITA CSV headers, and check Appendix A/B electronic filing status (Zero-PII).',
    inputSchema: {
      type: 'object',
      properties: {
        naicsCode: { type: 'string' },
        annualAvgEmployees: { type: 'number' },
        totalHoursWorked: { type: 'number' },
        headers: { type: 'array', items: { type: 'string' } },
        incidents: { type: 'array', items: { type: 'object' } },
      },
      required: ['naicsCode', 'annualAvgEmployees', 'totalHoursWorked'],
    },
  },
  {
    name: 'efw2-layout-lint',
    description: 'Lint de-identified/placeholder SSA EFW2 512-byte positional lines (RA/RE/RW/RO/RS/RT/RU/RV/RF) and 2026/2027 FICA OASDI caps. Actively rejects suspected real 9-digit SSNs.',
    inputSchema: {
      type: 'object',
      properties: {
        taxYear: { type: 'string' },
        lines: { type: 'array', items: { type: 'string' } },
      },
      required: ['lines'],
    },
  },
];

export async function handleMcpJsonRpc(request, { ppeBilling = null } = {}) {
  if (!request || typeof request !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid JSON-RPC request' } };
  }
  const id = request.id ?? null;
  const method = request.method;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        serverInfo: { name: 'us-compliance-schema-mcp-actor', version: '1.0.0' },
        capabilities: { tools: {} },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: MCP_TOOLS },
    };
  }

  if (method === 'tools/call') {
    const toolName = request.params?.name;
    const args = request.params?.arguments || {};

    if (!['ifta-58-calc', 'osha-ita-check', 'efw2-layout-lint'].includes(toolName)) {
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown MCP tool: ${toolName}` } };
    }

    if (ppeBilling) {
      const charge = await ppeBilling.charge(toolName, 1);
      if (charge.eventChargeLimitReached) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: JSON.stringify({ error: 'APIFY_PPE_CHARGE_LIMIT_REACHED', billing: ppeBilling.getSummary() }) }],
          },
        };
      }
    }

    let output;
    if (toolName === 'ifta-58-calc') output = computeIfta58Audit(args);
    else if (toolName === 'osha-ita-check') output = checkOshaItaAudit(args);
    else output = lintEfw2Layout(args);

    return {
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        isError: !output.ok && output.verdict === 'REJECTED_PII_DETECTED',
      },
    };
  }

  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer({ ppeBilling = null } = {}) {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpJsonRpc(req, { ppeBilling });
      if (res) process.stdout.write(JSON.stringify(res) + '\n');
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }) + '\n');
    }
  });
  return rl;
}

export function createMcpHttpServer({ ppeBilling = null } = {}) {
  return http.createServer(async (req, res) => {
    if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, actor: 'us-compliance-schema-mcp-actor', mcpReady: true, tools: MCP_TOOLS.map((t) => t.name) }));
      return;
    }
    if (req.method === 'POST' && req.url?.startsWith('/mcp')) {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const rpcRes = await handleMcpJsonRpc(body, { ppeBilling });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(rpcRes ? JSON.stringify(rpcRes) : '');
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }));
      }
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}
