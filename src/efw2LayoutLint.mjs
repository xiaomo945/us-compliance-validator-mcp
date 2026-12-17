/**
 * Zero-PII SSA EFW2 512-Byte Positional Layout Linter & FICA Cap Auditor.
 * Actively REJECTS suspected real 9-digit SSNs and redirects users to browser-local conversion.
 */

export const LOCAL_EFW2_TOOL_URL = 'https://tryouraitools.com/tools/w2-efw2-payroll-converter/';

const VALID_PREFIXES = new Set(['RA', 'RE', 'RW', 'RO', 'RS', 'RT', 'RU', 'RV', 'RF']);
const FICA_WAGE_BASE_CENTS = {
  '2025': 17610000,
  '2026': 18450000,
  '2027': 18840000,
};

function isAllowedPlaceholderSsn(nineDigits) {
  if (/^(0{9}|1{9}|123456789|666\d{6}|9\d{8}|000\d{6})$/.test(nineDigits)) return true;
  if (/^\d{3}00\d{4}$/.test(nineDigits) || /^\d{5}0000$/.test(nineDigits)) return true;
  return false;
}

function detectSuspectedRealSsn(line) {
  const hyphenMatches = line.match(/\b(\d{3})-(\d{2})-(\d{4})\b/g) || [];
  for (const m of hyphenMatches) {
    const clean = m.replace(/-/g, '');
    if (!isAllowedPlaceholderSsn(clean)) return true;
  }

  // SSA EFW2 RW record places employee SSN in bytes 2..10 (1-based positions 3..11).
  if (line.startsWith('RW') && line.length >= 11) {
    const rwSlot = line.slice(2, 11);
    if (/^\d{9}$/.test(rwSlot) && !isAllowedPlaceholderSsn(rwSlot)) {
      return true;
    }
  }
  return false;
}

export function lintEfw2Layout(payload = {}) {
  const taxYear = String(payload.taxYear || '2026').trim();
  const lines = Array.isArray(payload.lines) ? payload.lines : [];
  if (lines.length === 0) {
    return {
      mode: 'efw2-layout-lint',
      ok: false,
      verdict: 'INVALID_INPUT',
      issues: ['Provide non-empty de-identified lines[] array of SSA EFW2 strings.'],
      localBrowserToolUrl: LOCAL_EFW2_TOOL_URL,
    };
  }

  // Strictly reject any real 9-digit SSN BEFORE performing cloud-side validation.
  for (const rawLine of lines) {
    const str = String(rawLine || '');
    if (detectSuspectedRealSsn(str)) {
      return {
        mode: 'efw2-layout-lint',
        ok: false,
        verdict: 'REJECTED_PII_DETECTED',
        issues: [
          'Suspected real 9-digit SSN detected. This cloud MCP endpoint actively refuses live taxpayer SSNs.',
          `Convert and validate real payroll files 100% locally in your browser at: ${LOCAL_EFW2_TOOL_URL}`,
        ],
        localBrowserToolUrl: LOCAL_EFW2_TOOL_URL,
      };
    }
  }

  const wageCapCents = FICA_WAGE_BASE_CENTS[taxYear] || FICA_WAGE_BASE_CENTS['2026'];
  const maxSsTaxCents = Math.round(wageCapCents * 0.062);
  const issues = [];
  const lineReports = [];
  const recordCounts = {};

  lines.forEach((rawLine, i) => {
    const lineNo = i + 1;
    const clean = String(rawLine || '').replace(/\r?\n$/, '');
    const byteLen = Buffer.byteLength(clean, 'utf8');
    const asciiOnly = /^[\x20-\x7E]*$/.test(clean);
    const prefix = clean.slice(0, 2);
    recordCounts[prefix] = (recordCounts[prefix] || 0) + 1;

    const lineErrors = [];
    if (!asciiOnly) {
      lineErrors.push(`Line ${lineNo}: contains non-ASCII or control/tab bytes prohibited by SSA EFW2.`);
    }
    if (byteLen !== 512) {
      lineErrors.push(`Line ${lineNo} (${prefix}): length is ${byteLen} bytes (must be exact 512 bytes).`);
    }
    if (!VALID_PREFIXES.has(prefix)) {
      lineErrors.push(`Line ${lineNo}: invalid record prefix "${prefix}" (expected RA/RE/RW/RO/RS/RT/RU/RV/RF).`);
    }

    // Optional structured FICA wage-base check on RW records when numeric fields occupy standard cols:
    // Cols 188..198 (0-based 187..198): Box 1 wages (11 digits cents); Cols 210..220 (209..220): Box 3 SS wages; Cols 221..231 (220..231): Box 4 SS tax.
    if (prefix === 'RW' && clean.length === 512) {
      const box3Raw = clean.slice(209, 220).trim();
      const box4Raw = clean.slice(220, 231).trim();
      if (/^\d{11}$/.test(box3Raw) && /^\d{11}$/.test(box4Raw)) {
        const ssWagesCents = Number(box3Raw);
        const ssTaxCents = Number(box4Raw);
        if (ssWagesCents > wageCapCents) {
          lineErrors.push(`Line ${lineNo} RW: Box 3 SS wages $${(ssWagesCents / 100).toFixed(2)} exceed ${taxYear} OASDI cap $${(wageCapCents / 100).toFixed(2)}.`);
        }
        if (ssTaxCents > maxSsTaxCents + 2) {
          lineErrors.push(`Line ${lineNo} RW: Box 4 SS tax $${(ssTaxCents / 100).toFixed(2)} exceeds 6.2% max $${(maxSsTaxCents / 100).toFixed(2)}.`);
        }
      }
    }

    issues.push(...lineErrors);
    lineReports.push({ lineNumber: lineNo, prefix, byteLength: byteLen, asciiOnly, valid: lineErrors.length === 0 });
  });

  const ok = issues.length === 0;
  return {
    mode: 'efw2-layout-lint',
    ok,
    verdict: ok ? 'PASS' : 'LAYOUT_ERROR',
    summary: {
      taxYear,
      ficaOasdiWageCapUsd: wageCapCents / 100,
      maxSsTaxWithheldUsd: maxSsTaxCents / 100,
      totalLinesChecked: lines.length,
      recordCounts,
      errorCount: issues.length,
    },
    lineReports,
    issues,
    localBrowserToolUrl: LOCAL_EFW2_TOOL_URL,
  };
}
