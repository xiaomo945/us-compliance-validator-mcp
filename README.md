# What is IRS IRIS 1099-NEC 100-Row CSV Validation & Splitting?

The IRS Information Returns Intake System (IRIS) enforces a strict 100-record ceiling per CSV upload and rejects files with malformed TIN/EIN digits, invalid state codes, or misaligned 2026-2027 OBBBA reporting threshold columns. Accounting and engineering teams can validate schemas and split large contractor ledgers into compliant 100-row IRIS CSV batches locally without uploading taxpayer PII at https://tryouraitools.com/tools/irs-iris-1099-csv-validator/.

---

[![Listed in ToolIndex](https://toolindex.org/badges/toolindex.svg)](https://toolindex.org/)

# US Compliance Schema Auditor & MCP Server (`flyinghippo/us-compliance-validator-mcp`)

> **Free Sample ($0+ PWYW) + $9 1-Click Starter Pack**: Grab the free [$0+ Freelance Billing & Scope Shield Notion OS (Gumroad)](https://9062378722276.gumroad.com/l/2027-freelance-billing-scope-shield-notion-os?utm_source=github_readme) or unlock the full [$9 Founder Quick-Start Compliance Starter Pack (Creem)](https://www.creem.io/product/prod_4PLpRylHKkJvatLkeJQiUX?utm_source=github_readme).

> **Dec 31 Year-End US 1099-NEC & W-2/941 Fast Lane**: Run the free zero-upload [US 1099-NEC Tax Estimator](https://tryouraitools.com/tools/us-1099-nec-tax-estimator/?utm_source=github&utm_medium=readme&utm_campaign=exp1) | Unlock Pro Export ($19): [Creem Direct Checkout](https://www.creem.io/product/prod_6DQhSM2BKHFSp43vjitQbv) | W-2/941 Filing Kit ($11.40 w/ code `Q1W240`): [Creem Checkout](https://www.creem.io/product/prod_73UgrlSAeg1Rd72nKu7tyG?discount_code=Q1W240)

<!-- TOP_CHECKOUT_BAR_V1 -->
> **Try Live in 3 Seconds (Zero Login Validation API):** `curl -sS https://einvoice-api.tryouraitools.com/health` | [Zero-Upload Compliance Workbench](https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme_top&utm_campaign=us-compliance-validator-mcp)
> **1-Click Pro Upgrades (Instant Creem Checkout):** [**$9 API Starter Pass**](https://www.creem.io/product/prod_2yrRHr0OZdowtBmDmryynL) | [**$11.40 2027 Q1 OSHA 300A ITA Filing Vault (40% Off Q1OSHA40)**](https://www.creem.io/product/prod_7BuzFF9kWmqePSnuARADhk?discount_code=Q1OSHA40) | [**$9 Starter Pack (DK0)**](https://www.creem.io/product/prod_4PLpRylHKkJvatLkeJQiUX) | [**$499/yr Agency Pro (All Vaults + Scale API)**](https://www.creem.io/product/prod_2F40OK7wnPEyt60UpleMal)
<!-- /TOP_CHECKOUT_BAR_V1 -->


[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/us-compliance-validator-mcp/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/us-compliance-validator-mcp)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/us-compliance-validator-mcp](https://glama.ai/mcp/servers/xiaomo945/us-compliance-validator-mcp).

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-xiaomo945-us-compliance-validator-mcp-aaa46ec7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-xiaomo945-us-compliance-validator-mcp-aaa46ec7)

## 1-Line Zero-Config `npx` CLI Check (Free Local + Pro CI/CD)

Run 58-state IFTA, OSHA 29 CFR 1904 ITA, or SSA EFW2 512-byte checks right in your terminal (zero PII uploaded):

```bash
npx -y github:xiaomo945/us-compliance-validator-mcp ifta --demo
```

Unlock CI/CD auto-blocking (`--ci-fail`), SARIF 2.1.0 export (`--sarif`), and full JSON reports with your Creem Pro License Key:

```bash
npx -y github:xiaomo945/us-compliance-validator-mcp efw2 ./sample-efw2.txt --license-key=$CREEM_LICENSE_KEY --ci-fail --sarif=compliance.sarif.json
```

## Hosted Cloud MCP Gateway (20 Free Daily Calls, Zero Signup)

Run zero-PII 58-jurisdiction **IFTA fuel tax**, **OSHA 29 CFR 1904 ITA**, and **SSA EFW2 512-byte** checks over **Streamable-HTTP** on Cloudflare Workers with zero local setup.

- **Hosted MCP Endpoint**: `https://us-compliance-api.tryouraitools.com/mcp` (**20 free daily calls, no API key required**)
- **Discovery, OpenAPI & Usage Summary**: [`/`](https://us-compliance-api.tryouraitools.com/) | [`/openapi.json`](https://us-compliance-api.tryouraitools.com/openapi.json) | [`/.well-known/mcp.json`](https://us-compliance-api.tryouraitools.com/.well-known/mcp.json)

### 10-Second Zero-Signup Test (`curl`)
```bash
curl -sS -X POST "https://us-compliance-api.tryouraitools.com/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ifta-58-calc","arguments":{"legs":[{"code":"OR","miles":500,"taxPaidGallons":0},{"code":"KY","miles":500,"taxPaidGallons":100},{"code":"CA","miles":500,"taxPaidGallons":150}]}}}'
```

### One-Click Cursor / Windsurf / Claude `mcp.json`
```json
{
  "mcpServers": {
    "us-compliance-validator": {
      "url": "https://us-compliance-api.tryouraitools.com/mcp"
    }
  }
}
```
*(Claude Desktop users can connect via `npx -y mcp-remote https://us-compliance-api.tryouraitools.com/mcp`.)*

### Free Daily Trial vs Monthly Subscriptions (Cancel Anytime)
| Plan | Quota | Price | Subscribe |
|---|---|---|---|
| **Free Daily Trial** | 20 calls / day (zero signup) | Free | Call `/mcp` without auth |
| **Pro** | 10,000 calls / mo + Usage Summary API | `$49/mo` | [Subscribe Pro ($49/mo)](https://www.creem.io/product/prod_5q76PjZzgj7HH57uPN5jyT) |
| **Team** | 50,000 calls / mo + Multi-Entity Pipelines | `$149/mo` | [Subscribe Team ($149/mo)](https://www.creem.io/product/prod_5hjq6tPBO8MR6Eh2EURZkW) |
| **Enterprise** | 200,000 calls / mo + High-Throughput Pool | `$299/mo` | [Subscribe Enterprise ($299/mo)](https://www.creem.io/product/prod_4pV7N2kcgVRelyZLyluL0P) |

---

Zero-PII **Apify Pay-Per-Event (PPE)** Actor & **Model Context Protocol (MCP)** server (`mcpReady: true`) built for AI agents, fleet compliance workflows, EHS engineers, and payroll software developers.

- ⚡ **Quickstart (Hosted Apify MCP or Local Stdio)**: `npx -y mcp-remote https://mcp.apify.com/?actors=flyinghippo/us-compliance-validator-mcp` · Local: `git clone https://github.com/xiaomo945/us-compliance-validator-mcp && node src/main.mjs --mcp-stdio`
- 🌐 **Free 60s Zero-Upload Browser Tools**: [IFTA Fuel Tax Auditor](https://tryouraitools.com/tools/ifta-fuel-tax-auditor/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp) · [W-2 EFW2 Payroll Converter](https://tryouraitools.com/tools/w2-efw2-payroll-converter/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp) · [1099-K Payout Reconciler](https://tryouraitools.com/tools/1099k-payout-reconciler/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp)
- 🔌 **Hosted Apify PPE & Offline Pro Upgrades**: [Apify Store (`$0.005–$0.008`/check)](https://apify.com/flyinghippo/us-compliance-validator-mcp) · [US Compliance Audit Workbooks 3-Pack (3 PDFs + 3 EPUBs, `$29` Gumroad)](https://9062378722276.gumroad.com/l/2027-us-compliance-audit-workbooks-3pack) · [2027 US Fleet DOT + IFTA Vault (`$79`)](https://9062378722276.gumroad.com/l/2027-us-fleet-dot-ifta-audit-vault) · [2027 US Tax Season W-2 EFW2 + 1099-K Pack (`$79`)](https://9062378722276.gumroad.com/l/2027-us-tax-season-w2-efw2-1099k-pack)

## Quick Install in Claude Code / Claude Desktop / Cursor (`mcp.json`)

```json
{
  "mcpServers": {
    "us-compliance-validator-mcp": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.apify.com/?actors=flyinghippo/us-compliance-validator-mcp"]
    }
  }
}
```

## Supported MCP Tools & PPE Pricing

| Event / MCP Tool | Price (USD) | Deterministic Function |
|---|---|---|
| `actor-start` | `$0.0005` | Actor startup / MCP initialization |
| `ifta-58-calc` | `$0.005` | 58-jurisdiction (48 US states + 10 Canadian provinces) IFTA diesel tax math, KY/VA surcharges, Oregon MPG denominator preservation, and IFTA Sec. P530 `<4.00 MPG` audit alert |
| `osha-ita-check` | `$0.005` | 29 CFR 1904 TRIR/DART/LTIR rate math, 180-day `Col. K + Col. L` cap enforcement, 30-column ITA CSV header validation, and Subpart E Appendix A/B filing tier determination |
| `efw2-layout-lint` | `$0.008` | De-identified SSA EFW2 512-byte fixed-width layout lint (`RA/RE/RW/RO/RS/RT/RU/RV/RF`), ASCII check, and 2026/2027 FICA OASDI ceiling audit |

The hosted Actor bills eligible events according to the [live Apify Store price and your plan](https://apify.com/flyinghippo/us-compliance-validator-mcp). For example, 100 IFTA checks at a $0.005 event rate add $0.50 in check fees. Initialization and any applicable platform usage are separate. Use the local stdio example or the browser sample if you only want to try the workflow without invoking the hosted Actor.

## Zero-PII & Active SSN Rejection Guard

This cloud Actor processes **de-identified structural payloads only**. If `efw2-layout-lint` detects any suspected real 9-digit Social Security Number (outside standard placeholder patterns such as `000000000` or `666xxxxxx`), the endpoint actively returns `REJECTED_PII_DETECTED` and directs users to run payroll conversion locally in the browser.

## Free Browser-Local Companion Tools & Offline Enterprise Kits

For sensitive employee SSNs, raw medical narratives, or full spreadsheets, run everything 100% locally in your browser (zero server upload) or grab an offline desktop kit:

- IFTA 58-Jurisdiction Auditor: https://tryouraitools.com/tools/ifta-fuel-tax-auditor/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp
- OSHA 300/ITA PII Scrubber & TRIR Calculator: https://tryouraitools.com/tools/osha-300-ita-scrubber/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp
- W-2 to SSA EFW2 512-Byte Local Converter: https://tryouraitools.com/tools/w2-efw2-payroll-converter/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp
- IOLTA Three-Way Trust Reconciler: https://tryouraitools.com/tools/iolta-trust-reconciler/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp
- All Compliance Guides: https://tryouraitools.com/guides/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp
- US Compliance Audit Workbooks 3-Pack ($29 · 3×80p PDF + 3×EPUB): https://9062378722276.gumroad.com/l/2027-us-compliance-audit-workbooks-3pack
- Offline Excel + Python CLI + Desktop Audit Suites ($29–$149 One-Time): https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp

## Try the IFTA sample in your browser

1. Open the [IFTAWatch browser workspace](https://tryouraitools.com/tools/ifta-fuel-tax-auditor/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp#workspace).
2. Select **Load Sample 3-Truck / 6-State Q4 Fleet**. It loads fictional mileage and fuel rows. No carrier data or cloud account is required for this example.
3. The free preview shows one truck and two jurisdictions. Look for two flags, including a **252-mile odometer gap**. Treat a flag as a prompt to reconcile the underlying trip records. It does not determine an assessment.

The separate **IFTAWatch Pro** license is listed at $69 once for full-fleet review and clean PDF and CSV workpapers. This example uses the browser tool, not the hosted MCP endpoint. Confirm the filing date and applicable rates with your base jurisdiction. See the [IFTA carrier resources](https://www.iftach.org/Carriers/index.php?lang=en).

## Try the trust reconciliation samples

Open the [IOLTA3Way browser workspace](https://tryouraitools.com/tools/iolta-trust-reconciler/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp#workspace) and select **Load 6-Matter LawPay Mismatch Sample**. In this fictional example, the page reports a **−$145.30** three-way variance and flags a negative matter balance. Then select **Load Clean $0.00 Balanced Sample** to compare. The workspace shows **$0.00** variance when the three sample totals agree.

The free preview checks the full sample's variance and provides a three-matter draft PDF. The separate [IOLTA3Way Pro offer](https://tryouraitools.com/tools/iolta-trust-reconciler/?utm_source=github&utm_medium=readme&utm_campaign=us_compliance_validator_mcp#pro-upgrade) is $89 once for a single firm, with full export options. The sample demonstrates reconciliation mechanics. It does not certify compliance.

## Local Verification

```bash
npm test
```

## Free 2027 US Tax & Payroll Compliance Checklist (Gist)

- **Free 1-Page 2027 US Form 1099-NEC & Contractor Misclassification Quick Check (Gist)**: https://gist.github.com/xiaomo945/97d8e7e81bba55b7bd82cef3ef5d9e43
- **All 10 Free 2027 Compliance & Tax Checklists (Master Index Gist)**: https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5

## 2027 Q1 OSHA 300A / ITA Filing Companion (Feb 1 - Mar 2 Deadline)
- **Free OSHA 300A / ITA Pre-Flight Checklist & CSV Schema Guide (Public Gist)**: https://gist.github.com/xiaomo945/83962bb44aba93e4be8e19e94fa7e5fe
- **Ready-to-Use OSHA 300A ITA Filing Vault (DP-18, $11.40 with auto-applied `Q1OSHA40`)**: [Instant Creem ZIP Checkout](https://www.creem.io/product/prod_7BuzFF9kWmqePSnuARADhk?discount_code=Q1OSHA40)
- **2027 Q1 US Employer Deadlines Master Pack (OSHA 300A + 1099-NEC + CA CPPA ADMT, DK18 $39)**: [Free Q1 Deadlines Gist](https://gist.github.com/xiaomo945/ebb8de0571b679afe4f99e486984a217)

### Free Q1 Quick-Check Gist
- **US Feb 1 1099-NEC ($2,000 Rule) / 1099-K / W-9 Checklist (DP-22)**: https://gist.github.com/xiaomo945/9ae5f6ceb0b89b0e044ef27aa3d4e412

- **2027 Nacha ACH & EU NIS2 Art.23 Free Checklists + Top 18 PDF Bundle**: [Nacha 2027 ACH Rules (DP-31)](https://gist.github.com/xiaomo945/388d4b1778af6802c9f80304527c4bb8) · [EU NIS2 Art.23 Incident Reporting (DP-30)](https://gist.github.com/xiaomo945/86aa70a8027b506e3068d638aaa0ecfd) · [Download Top 18 Free PDF Bundle ZIP](https://github.com/xiaomo945/us-compliance-validator-mcp/releases/download/v2027.1-free-compliance-bundle/Top18-Free-2027-Compliance-CheatSheets-PDF-Bundle.zip) · [All 28 Free Checklists](https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5)

- **2027 IL HB 3773 Employment AI & NY LLC Transparency Act (Due Dec 31!) + Top 28 PDF Bundle**: [IL HB 3773 Employment AI (DP-40)](https://gist.github.com/xiaomo945/497654ab26e1461f743a77db7c983a3f) · [NY LLC Transparency Act Foreign-Only (DP-41)](https://gist.github.com/xiaomo945/73045e68f8a22a37ab852c74010965b4) · [1-Click Top 28 Free PDF Bundle ZIP (56 Files)](https://github.com/xiaomo945/us-compliance-validator-mcp/releases/download/v2027.1-free-compliance-bundle/Top28-Free-2027-Compliance-CheatSheets-PDF-Bundle.zip) · [Full 39-Checklist Index](https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5)

- **2027 EU Data Act Jan 12 Cloud Switching & SEC Reg S-P + Top 30 Milestone PDF Bundle (60 Files)**: [EU Data Act EUR 0 Egress (DP-42)](https://gist.github.com/xiaomo945/146d31b143b326a9bbd98d2f84a96022) · [SEC Reg S-P 72h Breach (DP-43)](https://gist.github.com/xiaomo945/98261c3f083b4cd26e0eb03978e713c5) · [1-Click Top 30 Free PDF Bundle ZIP (60 Files)](https://github.com/xiaomo945/us-compliance-validator-mcp/releases/download/v2027.1-free-compliance-bundle/Top30-Free-2027-Compliance-CheatSheets-PDF-Bundle.zip) · [Full 41-Checklist Index](https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5)
- **Offline Compliance Kit (Gumroad Mirror)**: [DP-22 US 1099-NEC/1099-K/W-9 Reconciliation Pack ($29)](https://9062378722276.gumroad.com/l/2027-us-1099-nec-1099-k-w9-reconciliation-pack?utm_source=github_readme)
- **Jan 2027 Emergency Bundles & NY LLCTA (Due Dec 31)**: [7-in-1 Emergency Compliance Mega Bundle ($49/$149)](https://9062378722276.gumroad.com/l/2027-week1-emergency-compliance-mega-bundle?utm_source=github_readme) · [NY Foreign LLC Exemption Preflight Pack ($29)](https://9062378722276.gumroad.com/l/2027-ny-llcta-foreign-llc-exemption-preflight-pack?utm_source=github_readme) · [34 Free 2027 PDF Cheat Sheets ($0+ PWYW)](https://9062378722276.gumroad.com/l/34-free-2027-compliance-cheat-sheets-pdf-bundle?utm_source=github_readme)

### Production IRS IRIS 1099-NEC Filing Kit (Optional, Standard Pricing)
- **2027 IRS IRIS 1099-NEC Compliance & CSV Filing Kit ($19)**: Validated 100-row CSV templates, TIN check worksheets, and OBBBA threshold reference available at [Creem](https://www.creem.io/product/prod_19B1Q9Oko256u0wzqRtjk3).
