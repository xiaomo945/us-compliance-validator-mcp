/**
 * Deterministic OSHA 29 CFR 1904 TRIR/DART, 180-Day Cap & 30-Col ITA Schema Auditor (Zero-PII).
 */

export const OSHA_ITA_30_COLUMNS = [
  'establishment_id', 'establishment_name', 'ein', 'company_name', 'street_address',
  'city', 'state', 'zip', 'naics_code', 'industry_description',
  'establishment_type', 'size', 'annual_average_employees', 'total_hours_worked', 'no_injuries_illnesses',
  'case_number', 'job_title', 'date_of_incident', 'time_of_incident', 'time_started_work',
  'incident_location', 'incident_description', 'narrative_before_incident', 'narrative_what_happened', 'narrative_injury_illness',
  'narrative_object_substance', 'incident_outcome', 'dafw_num_away', 'djtr_num_tr', 'type_of_incident',
];

const APPENDIX_B_PREFIXES = ['236', '237', '238', '311', '312', '313', '314', '315', '316', '321', '322', '323', '324', '325', '326', '327', '331', '332', '333', '334', '335', '336', '337', '339', '444', '445', '481', '483', '484', '485', '486', '488', '492', '493', '562', '622', '623', '721'];
const APPENDIX_A_PREFIXES = [...APPENDIX_B_PREFIXES, '111', '112', '113', '114', '115', '221', '423', '424', '441', '452', '491', '532', '711', '713', '722', '811', '812'];

const PII_RX = [
  /\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/,
  /\b(?:\+1[-.\s]*)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/,
  /\bDr\.?\s+[A-Z][a-z]{1,20}\b/,
];

export function checkOshaItaAudit(payload = {}) {
  const naics = String(payload.naicsCode || '').trim();
  const avgEmp = Math.max(1, Number(payload.annualAvgEmployees) || 0);
  const totalHours = Math.max(1, Number(payload.totalHoursWorked) || 0);
  const incidents = Array.isArray(payload.incidents) ? payload.incidents : [];
  const providedHeaders = Array.isArray(payload.headers) ? payload.headers.map((h) => String(h).trim().toLowerCase()) : null;

  const issues = [];
  if (!/^\d{6}$/.test(naics)) {
    issues.push(`Invalid 6-digit NAICS code "${naics}".`);
  }

  let missingCols = [];
  if (providedHeaders) {
    missingCols = OSHA_ITA_30_COLUMNS.filter((c) => !providedHeaders.includes(c));
    if (missingCols.length > 0) {
      issues.push(`Missing OSHA ITA 30-column CSV field(s): ${missingCols.join(', ')}`);
    }
  }

  const p3 = naics.slice(0, 3);
  let filingTier = '300A_POSTING_ONLY';
  if (avgEmp >= 100 && APPENDIX_B_PREFIXES.includes(p3)) {
    filingTier = 'ITA_APPENDIX_B_300A_300_301';
  } else if (avgEmp >= 250 || (avgEmp >= 20 && APPENDIX_A_PREFIXES.includes(p3))) {
    filingTier = 'ITA_APPENDIX_A_300A_ONLY';
  }

  let gCount = 0;
  let hCount = 0;
  let iCount = 0;
  let jCount = 0;
  let totalDafwCapped = 0;
  let totalDjtrCapped = 0;
  let capTriggeredCases = 0;
  let piiHits = 0;

  const auditedCases = incidents.map((inc, idx) => {
    const caseNo = String(inc?.caseNumber || `CASE-${idx + 1}`);
    const rawDafw = Math.max(0, Math.trunc(Number(inc?.dafwDays) || 0));
    const rawDjtr = Math.max(0, Math.trunc(Number(inc?.djtrDays) || 0));
    const outcome = Number(inc?.outcomeCode || (rawDafw > 0 ? 2 : rawDjtr > 0 ? 3 : 4));

    const capHit = rawDafw + rawDjtr > 180;
    const cappedDafw = Math.min(180, rawDafw);
    const cappedDjtr = Math.min(Math.max(0, 180 - cappedDafw), rawDjtr);
    if (capHit) {
      capTriggeredCases += 1;
      issues.push(`Case ${caseNo}: Combined DAFW+DJTR (${rawDafw + rawDjtr}d) capped at 180 calendar days per 29 CFR 1904.7(b)(3).`);
    }
    if (outcome === 4 && (rawDafw > 0 || rawDjtr > 0)) {
      issues.push(`Case ${caseNo}: Outcome 4 (Other Recordable) contradicts DAFW/DJTR days > 0.`);
    }

    const narrative = String(inc?.narrative || '');
    for (const rx of PII_RX) {
      if (rx.test(narrative)) {
        piiHits += 1;
        issues.push(`Case ${caseNo}: PII pattern detected in narrative; scrub locally before March 2 ITA upload.`);
        break;
      }
    }

    if (outcome === 1) gCount += 1;
    else if (outcome === 2) hCount += 1;
    else if (outcome === 3) iCount += 1;
    else jCount += 1;

    totalDafwCapped += cappedDafw;
    totalDjtrCapped += cappedDjtr;

    return {
      caseNumber: caseNo,
      outcomeCode: outcome,
      rawDays: rawDafw + rawDjtr,
      cappedDafwDays: cappedDafw,
      cappedDjtrDays: cappedDjtr,
      capApplied: capHit,
    };
  });

  const totalCases = auditedCases.length;
  const dartCases = hCount + iCount;
  const trir = Math.round(((totalCases * 200000) / totalHours) * 100) / 100;
  const dart = Math.round(((dartCases * 200000) / totalHours) * 100) / 100;
  const ltir = Math.round(((hCount * 200000) / totalHours) * 100) / 100;

  return {
    mode: 'osha-ita-check',
    ok: missingCols.length === 0 && piiHits === 0 && /^\d{6}$/.test(naics),
    verdict: piiHits > 0 ? 'PII_SCRUB_REQUIRED' : missingCols.length > 0 || !/^\d{6}$/.test(naics) ? 'SCHEMA_FAIL' : 'PASS',
    summary: {
      naicsCode: naics,
      annualAvgEmployees: avgEmp,
      totalHoursWorked: totalHours,
      itaFilingTier: filingTier,
      totalCases,
      outcomes: { G_death: gCount, H_dafw: hCount, I_djtr: iCount, J_other: jCount },
      dartCases,
      totalCappedDafwDays: totalDafwCapped,
      totalCappedDjtrDays: totalDjtrCapped,
      cap180TriggeredCases: capTriggeredCases,
      trir,
      dartRate: dart,
      ltir,
      piiNarrativeHits: piiHits,
    },
    auditedCases,
    issues,
    companionToolUrl: 'https://tryouraitools.com/tools/osha-300-ita-scrubber/',
  };
}
