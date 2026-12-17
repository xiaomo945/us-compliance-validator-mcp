/**
 * Deterministic 58-Jurisdiction North America IFTA Fuel Tax & MPG Auditor (Zero-PII).
 */

export const IFTA_58_JURISDICTIONS = [
  { code: 'AL', country: 'US', name: 'Alabama', baseRate: 0.31, surcharge: 0.0, note: '' },
  { code: 'AR', country: 'US', name: 'Arkansas', baseRate: 0.285, surcharge: 0.0, note: '' },
  { code: 'AZ', country: 'US', name: 'Arizona', baseRate: 0.26, surcharge: 0.0, note: 'Use Class 8 rate' },
  { code: 'CA', country: 'US', name: 'California', baseRate: 0.996, surcharge: 0.0, note: 'CDTFA diesel rate' },
  { code: 'CO', country: 'US', name: 'Colorado', baseRate: 0.205, surcharge: 0.0, note: '' },
  { code: 'CT', country: 'US', name: 'Connecticut', baseRate: 0.524, surcharge: 0.0, note: '' },
  { code: 'DE', country: 'US', name: 'Delaware', baseRate: 0.22, surcharge: 0.0, note: '' },
  { code: 'FL', country: 'US', name: 'Florida', baseRate: 0.4027, surcharge: 0.0, note: '' },
  { code: 'GA', country: 'US', name: 'Georgia', baseRate: 0.371, surcharge: 0.0, note: '' },
  { code: 'IA', country: 'US', name: 'Iowa', baseRate: 0.325, surcharge: 0.0, note: '' },
  { code: 'ID', country: 'US', name: 'Idaho', baseRate: 0.32, surcharge: 0.0, note: '' },
  { code: 'IL', country: 'US', name: 'Illinois', baseRate: 0.779, surcharge: 0.0, note: 'Motor fuel + Part B' },
  { code: 'IN', country: 'US', name: 'Indiana', baseRate: 0.59, surcharge: 0.0, note: 'Surcharge integrated in pump rate; verify carrier split' },
  { code: 'KS', country: 'US', name: 'Kansas', baseRate: 0.26, surcharge: 0.0, note: '' },
  { code: 'KY', country: 'US', name: 'Kentucky', baseRate: 0.216, surcharge: 0.102, note: 'Includes $0.1020/gal KY Weight-Distance Surcharge on consumed gal' },
  { code: 'LA', country: 'US', name: 'Louisiana', baseRate: 0.2, surcharge: 0.0, note: '' },
  { code: 'MA', country: 'US', name: 'Massachusetts', baseRate: 0.24, surcharge: 0.0, note: '' },
  { code: 'MD', country: 'US', name: 'Maryland', baseRate: 0.4685, surcharge: 0.0, note: '' },
  { code: 'ME', country: 'US', name: 'Maine', baseRate: 0.312, surcharge: 0.0, note: '' },
  { code: 'MI', country: 'US', name: 'Michigan', baseRate: 0.478, surcharge: 0.0, note: '' },
  { code: 'MN', country: 'US', name: 'Minnesota', baseRate: 0.318, surcharge: 0.0, note: '' },
  { code: 'MO', country: 'US', name: 'Missouri', baseRate: 0.295, surcharge: 0.0, note: '' },
  { code: 'MS', country: 'US', name: 'Mississippi', baseRate: 0.18, surcharge: 0.0, note: '' },
  { code: 'MT', country: 'US', name: 'Montana', baseRate: 0.2975, surcharge: 0.0, note: '' },
  { code: 'NC', country: 'US', name: 'North Carolina', baseRate: 0.405, surcharge: 0.0, note: '' },
  { code: 'ND', country: 'US', name: 'North Dakota', baseRate: 0.23, surcharge: 0.0, note: '' },
  { code: 'NE', country: 'US', name: 'Nebraska', baseRate: 0.304, surcharge: 0.0, note: '' },
  { code: 'NH', country: 'US', name: 'New Hampshire', baseRate: 0.222, surcharge: 0.0, note: '' },
  { code: 'NJ', country: 'US', name: 'New Jersey', baseRate: 0.519, surcharge: 0.0, note: '' },
  { code: 'NM', country: 'US', name: 'New Mexico', baseRate: 0.21, surcharge: 0.0, note: 'Separate NM WDT filing required' },
  { code: 'NV', country: 'US', name: 'Nevada', baseRate: 0.27, surcharge: 0.0, note: '' },
  { code: 'NY', country: 'US', name: 'New York', baseRate: 0.3915, surcharge: 0.0, note: 'Separate NY HUT filing required' },
  { code: 'OH', country: 'US', name: 'Ohio', baseRate: 0.47, surcharge: 0.0, note: '' },
  { code: 'OK', country: 'US', name: 'Oklahoma', baseRate: 0.19, surcharge: 0.0, note: '' },
  { code: 'OR', country: 'US', name: 'Oregon', baseRate: 0.0, surcharge: 0.0, note: 'No IFTA fuel tax (uses OR Weight-Mile Tax); miles count in Fleet MPG denominator' },
  { code: 'PA', country: 'US', name: 'Pennsylvania', baseRate: 0.741, surcharge: 0.0, note: '' },
  { code: 'RI', country: 'US', name: 'Rhode Island', baseRate: 0.38, surcharge: 0.0, note: '' },
  { code: 'SC', country: 'US', name: 'South Carolina', baseRate: 0.28, surcharge: 0.0, note: '' },
  { code: 'SD', country: 'US', name: 'South Dakota', baseRate: 0.28, surcharge: 0.0, note: '' },
  { code: 'TN', country: 'US', name: 'Tennessee', baseRate: 0.27, surcharge: 0.0, note: '' },
  { code: 'TX', country: 'US', name: 'Texas', baseRate: 0.2, surcharge: 0.0, note: '' },
  { code: 'UT', country: 'US', name: 'Utah', baseRate: 0.365, surcharge: 0.0, note: '' },
  { code: 'VA', country: 'US', name: 'Virginia', baseRate: 0.318, surcharge: 0.145, note: 'Includes $0.1450/gal VA Surcharge on consumed gal' },
  { code: 'VT', country: 'US', name: 'Vermont', baseRate: 0.31, surcharge: 0.0, note: '' },
  { code: 'WA', country: 'US', name: 'Washington', baseRate: 0.494, surcharge: 0.0, note: '' },
  { code: 'WI', country: 'US', name: 'Wisconsin', baseRate: 0.309, surcharge: 0.0, note: '' },
  { code: 'WV', country: 'US', name: 'West Virginia', baseRate: 0.357, surcharge: 0.0, note: '' },
  { code: 'WY', country: 'US', name: 'Wyoming', baseRate: 0.24, surcharge: 0.0, note: '' },
  { code: 'AB', country: 'CA', name: 'Alberta', baseRate: 0.362, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'BC', country: 'CA', name: 'British Columbia', baseRate: 0.914, surcharge: 0.0, note: 'Includes provincial carbon levy (USD/gal eq.)' },
  { code: 'MB', country: 'CA', name: 'Manitoba', baseRate: 0.391, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'NB', country: 'CA', name: 'New Brunswick', baseRate: 0.542, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'NL', country: 'CA', name: 'Newfoundland & Labrador', baseRate: 0.461, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'NS', country: 'CA', name: 'Nova Scotia', baseRate: 0.431, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'ON', country: 'CA', name: 'Ontario', baseRate: 0.252, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'PE', country: 'CA', name: 'Prince Edward Island', baseRate: 0.394, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'QC', country: 'CA', name: 'Quebec', baseRate: 0.564, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
  { code: 'SK', country: 'CA', name: 'Saskatchewan', baseRate: 0.419, surcharge: 0.0, note: 'CAD/L converted USD/gal ref rate' },
];

const BY_CODE = new Map(IFTA_58_JURISDICTIONS.map((j) => [j.code, j]));
const NON_IFTA_STATES = new Set(['AK', 'HI', 'DC', 'YT', 'NT', 'NU']);

export function computeIfta58Audit(payload = {}) {
  const legs = Array.isArray(payload.legs) ? payload.legs : [];
  if (legs.length === 0) {
    return {
      mode: 'ifta-58-calc',
      ok: false,
      verdict: 'INVALID_INPUT',
      issues: ['Provide non-empty legs array of { code, miles, taxPaidGallons }.'],
      companionToolUrl: 'https://tryouraitools.com/tools/ifta-fuel-tax-auditor/',
    };
  }

  const issues = [];
  const piiKeys = ['driverName', 'ssn', 'cdlNumber', 'licenseNumber'];
  for (const leg of legs) {
    for (const k of piiKeys) {
      if (leg && leg[k]) {
        return {
          mode: 'ifta-58-calc',
          ok: false,
          verdict: 'REJECTED_PII_DETECTED',
          issues: [`Prohibited PII field "${k}" supplied. Strip driver identifiers or use our zero-upload local browser tool.`],
          companionToolUrl: 'https://tryouraitools.com/tools/ifta-fuel-tax-auditor/',
        };
      }
    }
  }

  let totalFleetMiles = 0;
  let totalTaxPaidGallons = 0;
  let oregonMilesInDenominator = 0;

  const aggregated = new Map();
  for (const raw of legs) {
    const code = String(raw?.code || '').trim().toUpperCase().replace(/^(US-|CA-)/, '');
    const miles = Math.max(0, Number(raw?.miles) || 0);
    const taxPaid = Math.max(0, Number(raw?.taxPaidGallons) || 0);

    if (NON_IFTA_STATES.has(code)) {
      issues.push(`Jurisdiction ${code} is non-IFTA (AK/HI/DC/Territories excluded from IFTA schedule).`);
      continue;
    }
    if (!BY_CODE.has(code)) {
      issues.push(`Unknown jurisdiction code "${code}". Expecting 1 of 58 IFTA members.`);
      continue;
    }

    totalFleetMiles += miles;
    totalTaxPaidGallons += taxPaid;
    if (code === 'OR') {
      oregonMilesInDenominator += miles;
    }

    const prev = aggregated.get(code) || { miles: 0, taxPaidGallons: 0 };
    aggregated.set(code, {
      miles: prev.miles + miles,
      taxPaidGallons: prev.taxPaidGallons + taxPaid,
    });
  }

  const computedMpg = totalTaxPaidGallons > 0 ? totalFleetMiles / totalTaxPaidGallons : 0;
  const overrideMpg = Number(payload.fleetAvgMpg) > 0 ? Number(payload.fleetAvgMpg) : null;
  const effectiveMpg = Math.round((overrideMpg ?? computedMpg) * 100) / 100;

  if (effectiveMpg > 0 && effectiveMpg < 4.0) {
    issues.push(`P530_LOW_MPG_AUDIT_RISK: Fleet MPG ${effectiveMpg.toFixed(2)} is below IFTA 4.00 MPG baseline; expect state audit inquiry.`);
  }
  if (oregonMilesInDenominator > 0) {
    issues.push(`OR_DENOMINATOR_PRESERVED: ${oregonMilesInDenominator} Oregon miles retained in Fleet MPG denominator with $0.00 IFTA fuel tax.`);
  }

  const breakdown = [];
  let totalNetTaxUsd = 0;
  for (const [code, agg] of aggregated.entries()) {
    const spec = BY_CODE.get(code);
    const taxableGallons = code === 'OR' || effectiveMpg <= 0 ? 0 : Math.round((agg.miles / effectiveMpg) * 100) / 100;
    const netTaxableGallons = Math.round((taxableGallons - agg.taxPaidGallons) * 100) / 100;
    const baseTaxUsd = Math.round(netTaxableGallons * spec.baseRate * 100) / 100;
    const surchargeUsd = Math.round(taxableGallons * spec.surcharge * 100) / 100;
    const netDueUsd = Math.round((baseTaxUsd + surchargeUsd) * 100) / 100;
    totalNetTaxUsd = Math.round((totalNetTaxUsd + netDueUsd) * 100) / 100;

    breakdown.push({
      code,
      country: spec.country,
      name: spec.name,
      miles: agg.miles,
      taxPaidGallons: Math.round(agg.taxPaidGallons * 100) / 100,
      taxableGallons,
      netTaxableGallons,
      baseRate: spec.baseRate,
      surchargeRate: spec.surcharge,
      surchargeUsd,
      netDueUsd,
      note: spec.note,
    });
  }

  const p530Alert = effectiveMpg > 0 && effectiveMpg < 4.0;
  return {
    mode: 'ifta-58-calc',
    ok: !p530Alert && !issues.some((x) => x.startsWith('Unknown') || x.includes('non-IFTA')),
    verdict: p530Alert ? 'AUDIT_RISK_P530' : 'PASS',
    jurisdictionUniverseCount: IFTA_58_JURISDICTIONS.length,
    summary: {
      totalFleetMiles,
      totalTaxPaidGallons: Math.round(totalTaxPaidGallons * 100) / 100,
      oregonMilesRetainedInDenominator: oregonMilesInDenominator,
      effectiveFleetMpg: effectiveMpg,
      p530Sub4MpgRisk: p530Alert,
      totalNetTaxDueUsd: totalNetTaxUsd,
    },
    breakdown,
    issues,
    companionToolUrl: 'https://tryouraitools.com/tools/ifta-fuel-tax-auditor/',
  };
}
