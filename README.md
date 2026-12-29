# SIP 2 Investigation Data Pack — Complete Vendor Solution

A comprehensive framework and toolkit for vendor-provided books & records analysis supporting UK insolvency practitioners' compliance obligations under SIP 2 (Investigations) and related regulatory guidance.

---

## Contents

### 1. Core Deliverables

#### **sip2-investigation-datapack-draft.xlsx**
A working multi-tab spreadsheet template (10 sheets, 190 formulas) that serves as the master deliverable to the insolvency practitioner. Pre-built with:

- **Cover & Instructions** — Case metadata input, tab index, usage guide
- **Summary Dashboard** — Auto-aggregates flags from all other tabs; one-glance sign-off status
- **Evidence Log** — Document request tracking (16 standard source documents); auto-flags overdue requests >14 days
- **SoA Reconciliation** — Line-by-line balance sheet comparison; deficiency account bridge with variance testing (>15% flag)
- **Asset & Liability Summary** — NBV vs. market value gap analysis; auto-flags valuations >20% variance
- **Connected Party Register** — s.435 connected-party mapping with transaction flagging
- **Financial History Timeline** — 12-month P&L & position; auto-identifies insolvency point
- **Preference/TUV Screen** — Transaction-level screening for consideration ratios <70% (TUV indicator)
- **Bank Pensions Cash** — Pension standing order matching against payroll; cash control breach detection
- **Bounce Back Loan Review** — BBL use-of-funds tracing and compliance checklist

**Key features:**
- Input cells (yellow, blue text) vs. formula cells (black text) clearly distinguished
- Conditional formatting flags high-risk findings (red = FLAG, green = OK/Clear)
- Data validation dropdowns for consistent inputs
- All formulas recalculate live when data is entered
- Round-trip safe — can be edited further after population without breaking formulas

---

### 2. Node / SvelteKit Application & TypeScript Populator

The project has been refactored into a modern **Node + SvelteKit + TypeScript** application organized into modular directories under `src/lib/`. It features both an interactive web application and a CLI tool.

#### **Web Application (SvelteKit + Vite)**
- **Interactive Executive Dashboard**: Live KPI metrics, case particulars, and the complete "Shopping List of Findings" (Red = Disciplinary Risks, Green = Recovery Opportunities, Amber = Watch Items).
- **Interactive Analysis Tabs**:
  - **SoA Reconciliation & Deficiency Bridge** — Variance testing (>15% flags)
  - **Asset Valuation Gaps** — NBV vs. liquidation market value (>20% flags)
  - **Connected Parties (IA 1986 s.435)** — Shareholder & director mapping
  - **Financial History & Insolvency Window** — Balance-sheet insolvency emergence & trading-on calculation
  - **TUV Screen (IA 1986 ss.238/339)** — Consideration ratios <70% and statutory lookback windows
  - **Pensions & SIP 11 Cash Controls** — Unremitted pension deductions (TPR referral) & 48-hr sweep audit
  - **COVID Bounce Back Loan (BBL)** — Declared vs. actual use tracing & CDDA s.6 director conduct risk
  - **Late Payment Act 1998** — Statutory interest (8% + BoE rate) and fixed compensation calculation
- **Findings Report (`/report`)**: Print/PDF-ready executive report with typography matching professional legal publications.
- **Regulatory Framework (`/methodology`)**: Interactive viewer for the 7 investigation methodologies and Common Sanctions Guidance disciplinary tariff.
- **Priority Roadmap (`/roadmap`)**: Ease vs. Impact ranking of 21 investigation tests.
- **Spreadsheet Generation & Export**: 1-click download of the populated Excel workbook (`.xlsx`) via `/api/populate` endpoint or browser populator.

**Start the Web Application:**
```bash
npm run dev
# Open http://localhost:5173
```

#### **TypeScript CLI Populator**
A typed Node/CLI tool translating `sip2_populate.py` using `exceljs`, providing identical CLI syntax and backward compatibility:
```bash
# Populate master spreadsheet template from raw CSV/JSON files:
npm run populate -- --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --output case_CVL_0231_datapack_populated.xlsx

# Run pre-configured test with built-in case data:
npm run test:populate

# Validation only mode:
npm run populate -- --data case_data/ --validate-only
```

#### **Architecture & Directory Layout**
```
src/
├── cli/
│   └── index.ts                 # CLI entrypoint (replaces sip2_populate.py)
├── lib/
│   ├── types/                   # Strong TypeScript domain & orchestration models
│   ├── orchestrator/            # Supervisory Multi-Agent Architecture
│   │   ├── supervisory-agent.ts # DAG planner, execution lock & human review gates
│   │   ├── case-database.ts     # Live local SQLite database seeded from case files
│   │   ├── ledger-aci.ts        # Context-bounded ACI with 50-row pagination
│   │   ├── boundary-schemas.ts  # Strict Zod boundary validation schemas
│   │   ├── proof-engine.ts      # Independent mathematical & SHA-256 verifier
│   │   ├── circuit-breaker.ts   # TTL, token budgets & repetition detectors
│   │   ├── sandbox.ts           # Staging sandbox & quarantined recovery diffs
│   │   ├── checkpoint-manager.ts# Immutable state checkpoints
│   │   └── subagents/           # 5 specialized worker agents (live SQL queries)
│   ├── analysis/                # Modular domain analysis algorithms
│   ├── parsers/                 # Robust CSV/JSON parsing and sample data
│   ├── validators/              # Validation against RAW_DATA_FORMAT specs
│   ├── excel/                   # ExcelJS template populator (merged-cell safe)
│   ├── regulatory/              # Built-in methodologies & sanctions mapping
│   └── components/
│       └── orchestration/       # Full-screen horizontal DAG, inspector & control bar
└── routes/                      # SvelteKit pages and API endpoints
    ├── +page.svelte             # Full-screen horizontal DAG observability view
    ├── report/                  # Printable executive court report
    ├── methodology/             # Procedural & sanctions matrix viewer
    ├── roadmap/                 # Ease vs. Impact priority roadmap
    └── api/                     # REST endpoints for orchestration & Excel population
```

---

### 2.1 Multi-Agent Supervisory Orchestration & Cryptographic Provenance

The platform features an enterprise-grade multi-agent orchestration architecture:
- **Supervisory Planning Gate**: `SupervisoryAgent` generates a deterministic `execution_plan.json` dependency graph and imposes a hard execution lock until approved by a Senior Insolvency Practitioner.
- **Role Partitioning**: 5 isolated sub-agents (`soa_reconciler`, `asset_valuation`, `tuv_examiner`, `public_registers`, `debt_recovery`).
- **Context-Bounded Agent-Computer Interface (ACI)**: Programmatic pagination capping reads to 50 rows per tool invocation (`read_ledger_chunk`, `query_sqlite`), eliminating unbounded context dumping.
- **Autonomous Risk Mitigation (Circuit Breakers)**: Hard 60-second TTL, 8,000 token budget, and repetition detectors to halt runaway loops.
- **Cryptographic Provenance & Zero-Fixture Grounding**: Eliminates all mock fixtures. Data-access tools query a local SQLite database (`case-database.ts`) and attach SHA-256 hashes, raw row counts, and schema signatures to all records.
- **Independent Proof Engine**: Validates Zod boundary contracts and independently evaluates live SQLite mathematical invariants (Net Trial Balance = 0, Deficiency Movement Gap = £475,300, Distressed Asset Write-Downs = £90,000, Section 127 Void Outflows = £64,200, Late Payment Interest = £296,040).
- **Quarantined Staging Sandbox**: All recoveries are isolated in diff objects before human sign-off.
- **Observability UI**: Full-screen horizontal DAG with step-by-step linear execution controls and Demo Trinity node cards (Task, Action, Result).


---

### 3. Data Format Specification

#### **RAW_DATA_FORMAT.md**
Complete technical specification of the 13 raw data input files required:

1. **case_metadata.json** (REQUIRED) — Case reference, dates, jurisdiction
2. **filed_accounts.csv** — Last 2–3 years' accounts (line by line)
3. **statement_of_affairs.csv** — SoA at appointment date
4. **trial_balance.csv** — Trial balance at appointment
5. **deficiency_bridge.csv** — Bridge components (P&L, impairments, etc.)
6. **fixed_assets.csv** — Asset register with NBV & market value
7. **monthly_financials.csv** — 12 months pre-appointment P&L & position
8. **bank_transactions.csv** — Full bank export (all accounts, 12 months pre-appt)
9. **payroll.csv** — 12 months employee/pension deductions
10. **shareholder_register.csv** — Shareholders & connected-party data
11. **director_register.csv** — Directors & appointment/resignation dates
12. **bbl.csv** — Bounce Back Loan details (if applicable)
13. **bank_accounts.csv** — Estate account controls & interest-bearing status

**Each file includes:**
- Field definitions with data types (string, number, date)
- Format examples with realistic sample data
- Validation rules and error handling

**Key principles:**
- All dates: **YYYY-MM-DD** format
- All currency: numeric, no £ symbol or commas
- All percentages: decimals (0.15 = 15%)
- Missing data: leave blank (not zero)
- Case-sensitive matching for pension providers (NEST, Now Pensions, etc.)

---

### 4. Regulatory & Compliance Framework

#### **books-and-records-analysis-methodology.xlsx**
Comprehensive table describing the methodology for each of 7 core investigation areas:

| Procedural Area | Data Required | Calculation & Testing | Key Metrics | Risk & Recovery Indicators |
|---|---|---|---|---|
| CVL Section 100 | SoA, accounts, asset valuations, shareholder data | SoA reconciliation, deficiency bridge, variance analysis >15% | Reconciliation variance (%), connected-party exposure (£) | Deficiency unexplained → creditor challenge, asset gaps → reduced dividend |
| All Case Administration | CT600, CH filings, bank statements, payroll, PAYE/NIC | Tax filing status, deadline tracking, client money segregation, cash management | CT penalty exposure (£), filings due in 90 days, receipts posted within 48hrs (%) | Late CT600 → penalty accrues; local account active post-appt → SIP 11 breach |
| Distributions | Claims register, creditor data, HMRC preferential, prescribed part | Claims audit, HMRC secondary preferential classification, prescribed part calculation s.176A, dividend waterfall | Admitted claims (£), HMRC preferential (£), prescribed part (£), pence-in-the-pound by class | HMRC debt misclassified → dividend must be recalled; prescribed part omitted → unsecured underpaid |
| Reporting & Progression (Scotland) | R&P accounts, bank statements, realisation schedule, fees | R&P to bank reconciliation, remuneration apportionment by period, progression narrative | R&P variance (£), realisation rate (%), fees as % of realisations | R&P does not reconcile → report cannot be filed; fee claim spans periods → misleading reporting |
| IVA/CVA Proposal Review | I&E statement, bank statements, tax returns, comparator outcome | Income verification, expenditure audit (essential vs. discretionary), disposable income calc, comparative outcome testing | Disposable income (£ p.m.), discretionary spend identified (£), proposal term (months) | I&E overstates expenses → contribution understated → proposal fails post-approval |
| Pensions Bank Checks | Bank transaction export, payroll records, pension provider list | Standing order matching against payroll deductions, 7–14 day lag tolerance, pension cessation timing | Months with deduction but no payment (count), contribution cessation date vs. trade cessation (days) | Deduction not remitted → breach of trust, TPR referral required; employer contribution ceased selectively → preference evidence |
| Administration Proposals & SoA | SoA, filed accounts, asset valuations, lease schedules | SoA completeness check, asset valuation bridge >20%, leasehold liability assessment, realism test | SoA completeness (%), asset variances >20%, deficiency as % of turnover | Material asset omitted → creditor challenge; valuation overly optimistic → extension request contested |

---

#### **regulatory-sources-ip-obligations.xlsx**
Mapping of each investigation area to the specific UK regulators, statutory instruments, and SIPs that mandate those investigations. Includes:

- **SIP 2** (Investigations) — Core professional standard
- **SIP 7** (Financial Reporting) — R&P accounts, bank reconciliation
- **SIP 11** (Client Money Handling) — Segregation, interest-bearing, quarterly review
- **SIP 3.1/3.2** (IVA/CVA) — Proposal review, comparative outcomes
- **Insolvency Act 1986 ss.234–239** — Investigation and recovery powers
- **Dear IP Guidance** (Insolvency Service) — Practical direction on books & records
- **IPA Code of Ethics** — Professional competence and conduct

Each entry includes the regulator, source document, key requirement, and a hyperlink to the actual online resource.

---

#### **section-238-339-tuv-analysis.xlsx**
Detailed analysis guide for Section 238 (company TUV) and Section 339 (bankruptcy TUV) investigations. Covers:

- **Applicability** — Section 238 (CVL/Admin), Section 339 (Bankruptcy)
- **Relevant time window** — 2-year primary (no insolvency test), 5-year extended (if connected party)
- **Definition of undervalue** — No/minimal consideration received
- **Insolvency test** — Must be proven (or presumed if connected)
- **Connected party status** — s.435 definition and consequences
- **Good faith defence** — What must be shown
- **Relief & recovery** — Court discretion, what can be ordered
- **Time limitation** — 6-year application window
- **Evidence gathering** — What documents to secure and how to test

---

#### **common-sanctions-guidance-risk-map.xlsx**
Critical risk mapping showing how each high-risk omission in books & records analysis directly corresponds to a disciplinary category under the Insolvency Service's Common Sanctions Guidance (2016).

Covers 10+ breach categories including:
- SIP 2 investigations failure → £7,500 / £5,000 / £1,500 fine (tiers a/b/c)
- SIP 7 financial reporting failure → similar fines
- SIP 11 client money handling → £5,000 / £3,000 / £1,500
- Failure to realise assets → £7,500 / £2,000 / £1,500
- Professional competence breach → £7,500 / £5,000 / £2,000 (or exclusion)
- Misappropriation/unauthorised fees → £20,000 + exclusion
- Integrity breach → £10,000 / £5,000 + exclusion

**Key insight:** The vendor's systematic testing directly addresses every Common Sanctions Guidance breach category, substantially reducing disciplinary exposure for the IP.

---

### 5. Vendor Roadmap

#### **vendor-analysis-priority-roadmap.xlsx**
Prioritisation of 21 analyses across Tier 1 (bank & accounting data), Tier 2 (web API), and Tier 3 (web-scraping / public records) based on:

- **Ease** (1–5 scale: hard/manual/investigative to fast/automatable/mechanical)
- **Impact** (1–5 scale: low financial/compliance value to high recovery £ or high disciplinary risk)
- **Priority Score** = (Ease × 0.4) + (Impact × 0.6), weighted toward impact

**Top 10 (do first):**
1. Pension standing order check (Tier 1) — Ease 5, Impact 5
2. Estate cash & client money control (Tier 1) — Ease 5, Impact 5
3. **COVID Bounce Back Loan check (Tier 1)** — Ease 5, Impact 5
4. SoA reconciliation / deficiency bridge (Tier 1) — Ease 4, Impact 5
5. Dividend waterfall / HMRC preferential (Tier 1) — Ease 4, Impact 5
6. Prescribed part & unclaimed dividends (Tier 1) — Ease 4, Impact 4
7. CT600 & Companies House filing audit (Tier 1) — Ease 5, Impact 4
8. Pension contribution cessation timing (Tier 1) — Ease 4, Impact 4
9. Asset valuation NBV vs. market (Tier 1) — Ease 3, Impact 4
10. Companies House API cross-check (Tier 2) — Ease 5, Impact 4

---

## How It All Fits Together

### Workflow for a Case Team

1. **Gather raw data** from the company/debtor/directors in the 13 CSV/JSON formats (see RAW_DATA_FORMAT.md)

2. **Validate data** using the script's validation mode:
   ```bash
   python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
     --data case_data/ --validate-only
   ```

3. **Populate the template** automatically:
   ```bash
   python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
     --data case_data/ --output case_CVL_0231_datapack_populated.xlsx
   ```

4. **Review the populated datapack** with the IP:
   - Summary Dashboard shows flag count and sign-off status
   - Each tab's findings are colour-coded (red = FLAG, green = OK)
   - Input cells (yellow) remain editable for case team refinement

5. **Sign off** using the office-holder sign-off box in the Summary Dashboard

---

## Why This Matters

### For the Vendor

This toolkit positions the vendor as providing a **compliance service**, not just reporting:

- **Regulatory grounding:** Every test is justified by SIP 2, SIP 7, SIP 11, or statutory obligation (see regulatory-sources spreadsheet)
- **Risk reduction:** Common Sanctions Guidance mapping shows systematic testing addresses every disciplinary exposure category
- **Scalability:** Python script enables rapid, consistent population across a case portfolio
- **Professionalism:** Structured template, documented methodology, version control

### For the IP

- **De-risks the practice:** Systematic, documented testing reduces exposure to SIP 2 / professional competence breaches
- **Saves time:** Auto-population means 12 hours of manual data-entry becomes 2 hours of data gathering + 5 minutes of script execution
- **Improves quality:** Formulas catch errors (reconciliation gaps, deficiency mismatches, variance thresholds) that manual review might miss
- **Enhances credibility:** One-page dashboard + detailed findings per tab provide clear evidence of due diligence to creditors and regulators
- **Supports recoveries:** TUV, preference, asset valuation, and prescribed part analyses directly support litigation and creditor distributions

### For Creditors

- **Transparency:** SoA reconciliation and deficiency account bridge show exactly where the assets went
- **Confidence:** Systematic flag identification means no stone left unturned
- **Accountability:** Evidence log tracks every data request, showing IP diligence

---

## Getting Started

### Prerequisites

- Python 3.7+
- openpyxl: `pip install openpyxl`
- Excel or compatible spreadsheet software (for template review)

### Step 1: Prepare Raw Data

Create a `case_data/` directory with the 13 CSV/JSON files as specified in RAW_DATA_FORMAT.md. Start with just the required file (case_metadata.json) and add others as they become available.

### Step 2: Validate Data

```bash
python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --validate-only
```

Fix any validation errors (date format, currency format, etc.) before proceeding.

### Step 3: Populate

```bash
python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --output case_CVL_0231_datapack_populated.xlsx
```

The script will:
- Load all available data files
- Run analyses (reconciliation, variance testing, TUV screening, etc.)
- Populate the template tabs
- Save the output file

### Step 4: Review & Sign Off

Open the populated file in Excel. Review the Summary Dashboard:
- Green cells = Complete and clear
- Red cells = Outstanding findings requiring investigation

Complete the office-holder sign-off box once all flags are resolved or explained.

---

## File Reference

| File | Purpose | Audience |
|---|---|---|
| sip2-investigation-datapack-draft.xlsx | Master deliverable template to IP | IP, case team |
| sip2_populate.py | Data auto-population script | Vendor, case team |
| RAW_DATA_FORMAT.md | Data input specification | Vendor, case team |
| books-and-records-analysis-methodology.xlsx | Investigation methodology reference | Vendor, IP (for understanding) |
| regulatory-sources-ip-obligations.xlsx | SIP/statutory obligation mapping | Vendor, regulator/legal review |
| section-238-339-tuv-analysis.xlsx | TUV investigation guide | Vendor, contentious cases |
| common-sanctions-guidance-risk-map.xlsx | Disciplinary exposure mapping | Vendor, compliance/risk |
| vendor-analysis-priority-roadmap.xlsx | Implementation roadmap | Vendor |

---

## Support & Troubleshooting

### Common Issues

**Q: Script says "Missing data file: bank_transactions.csv"**
A: This file is optional. The script will warn but continue. If your case requires pension or cash control checks, provide bank_transactions.csv.

**Q: Validation fails on "Invalid date format"**
A: Ensure all dates are **YYYY-MM-DD** (e.g., 2024-06-15). The script does not accept DD/MM/YYYY or other formats.

**Q: Some tabs in the output are blank**
A: This is normal if the corresponding data file was not provided. Yellow input cells remain blank for the case team to fill in.

**Q: Formulas show #REF! error**
A: This usually means a tab was deleted or renamed. Re-run the script using a fresh copy of the template.

---

## Licensing & Attribution

This toolkit was developed as a vendor-neutral, standards-based solution supporting compliance with UK insolvency regulations (SIP 2, SIP 7, SIP 11, Insolvency Act 1986). All regulatory references are accurate as of July 2026.

---

## Version History

- **v1.0** (August 2026) — Initial release. 10-tab template, 190 formulas, 13-file data auto-population script, comprehensive methodology documentation.

---

## Contact & Feedback

For questions, bug reports, or feature requests, contact the vendor development team.

