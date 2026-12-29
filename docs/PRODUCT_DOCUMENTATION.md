# Nova Accounting — SIP 2 Investigation Data Pack Suite
## Comprehensive Product Documentation: Goals, Aims & Strategic Intentions

---

## 1. Executive Summary & Market Problem

### 1.1 The Regulatory Crisis in UK Insolvency Administration
In the United Kingdom, corporate insolvency practice is governed by some of the most rigorous professional and statutory standards in the financial world. When an Insolvency Practitioner (IP) is appointed over an insolvent company—whether via Creditors' Voluntary Liquidation (CVL), Administration, or Compulsory Liquidation—they assume personal fiduciary and regulatory duties under:
- **Statement of Insolvency Practice 2 (SIP 2)**: *Investigations by Office-Holders in Administrations and Liquidations*.
- **Statement of Insolvency Practice 7 (SIP 7)**: *Preparation of Insolvency Receipts and Payments Accounts*.
- **Statement of Insolvency Practice 11 (SIP 11)**: *The Handling of Funds in an Insolvency*.
- **The Insolvency Act 1986 (IA 1986)**: Sections 100, 176A, 214, 234, 238, 239, 339, and 435.
- **The Pensions Act 2004**: Section 88 mandatory remittance duties.
- **The Company Directors Disqualification Act 1986 (CDDA)**: Section 6 conduct reporting obligations.

Historically, books and records analysis has been executed manually. Case teams receive chaotic, incomplete records—spanning bank CSV exports, Sage/Xero ledgers, filed Companies House PDFs, and directors' handwritten Statement of Affairs. Case administrators frequently spend 40 to 80 hours per file cross-referencing disparate ledgers in unstructured Excel sheets.

This manual paradigm creates severe vulnerabilities:
1. **Severe Disciplinary Sanction Exposure**: Under the Insolvency Service's *Common Sanctions Guidance (2016)*, omissions in books and records investigation or client money mishandling attract personal fines of £1,500 to £10,000, formal reprimands, or license revocation.
2. **Substantial Unrealised Estate Value**: Tens or hundreds of thousands of pounds in statutory recoveries—such as unremitted pension deductions, Section 238 undervalue transactions, Bounce Back Loan diversions, and Late Payment Act interest—are routinely missed because manual sampling fails to catch line-item discrepancies.
3. **Fee Compression & Margin Erosion**: With fixed-fee CVL competition and statutory oversight of remuneration under Insolvency Rules, IP practices cannot afford weeks of manual investigative accounting on mid-market cases.

### 1.2 The Nova Accounting Solution
**Nova Accounting** refactors this workflow into a unified, automated, and mathematically verified platform. By translating raw data from 13 standard accounting and banking sources into verified statutory findings within seconds, Nova Accounting bridges the gap between regulatory compliance and commercial recovery.

```mermaid
flowchart LR
    A["Raw Insolvent Records<br/>(Bank, Accounts, SoA, Payroll)"] --> B["Nova Accounting<br/>Engine (TypeScript)"]
    B --> C["10-Tab Master Excel<br/>(190 Formulas Preserved)"]
    B --> D["Executive Findings<br/>'Shopping List'"]
    B --> E["Court & Regulatory<br/>Findings Report"]
    
    C --> F["Creditor Committee<br/>& Statutory Filing"]
    D --> G["Solicitor Recovery Demands<br/>(£ Uplift)"]
    E --> H["Insolvency Service &<br/>RPB Audit Defense"]
```

---

## 2. Product Vision, Mission & Philosophy

### 2.1 Vision Statement
To establish the industry standard intelligence and investigation infrastructure for UK insolvency, restructuring, and forensic accounting, ensuring zero regulatory omissions and maximizing statutory creditor recovery across every estate.

### 2.2 Mission Statement
To transform disparate, low-integrity corporate records into legally grounded, court-admissible evidence and quantified recovery assets—empowering case teams to complete forensic reviews in minutes while shielding office holders from disciplinary sanctions.

### 2.3 Core Product Principles & Intentions

| Principle | Strategic Intention | Operational Implementation |
| :--- | :--- | :--- |
| **Strict Statutory Grounding** | Every flag, ratio, and threshold must map directly to an Act of Parliament, Statutory Instrument, or SIP. | Algorithms reference specific sections (e.g. IA 1986 s.238, Pensions Act s.88, SIP 11). |
| **Non-Destructive Round-Trip Integrity** | Preserve spreadsheet usability for practitioners who must submit or amend working files. | Master Excel template recalculates 190 live formulas without breaking cell coordinates or merged ranges. |
| **Action-Oriented Quantification** | Don't just flag problems; attach a monetary value (£), an urgency tier, and an action plan. | The "Shopping List of Findings" classifies items into Red (Risk), Green (Recovery), and Amber (Watch). |
| **Defensive Evidence Logging** | Build an immutable audit trail that satisfies any Joint Insolvency Examination Board (JIEB) or RPB inspection. | Every variance calculation, transaction trace, and sweep log is stamped and reproducible. |
| **Dual Interface Accessibility** | Serve both high-volume automation scripts and interactive caseworkers. | Fully functional CLI tool alongside an interactive SvelteKit web application and API endpoints. |

---

## 3. Detailed Strategic Goals & Procedural Aims

Nova Accounting addresses seven distinct procedural areas of UK insolvency practice:

```mermaid
flowchart TD
    Core["Nova Accounting Investigation Platform"]
    
    Core --> P1["1. CVL & SoA Deficiency Forensics"]
    Core --> P2["2. Asset Realisation & Gap Analysis"]
    Core --> P3["3. Contentious Transactions & Avoidance"]
    Core --> P4["4. Employee Trust & Pension Integrity"]
    Core --> P5["5. Estate Funds & SIP 11 Compliance"]
    Core --> P6["6. COVID Facility & BBL Scrutiny"]
    Core --> P7["7. Asset Creation (Late Payment Act)"]
```

---

### Procedural Aim 1: CVL Section 100 & Statement of Affairs Deficiency Forensics

#### The Statutory Mandate
Under Insolvency Act 1986 s.100 and SIP 2, the office-holder must review the directors' Statement of Affairs (SoA) against historical balance sheets. The deficiency account must explain how the company moved from historical net asset positions to the final deficit shown at appointment.

#### Product Goals & Mechanics
1. **Automated Balance Sheet Bridge**: Compares last filed balance sheet lines against SoA figures line-by-line.
2. **Variance Testing**: Flags any line item where variance exceeds **15%** (`threshold = 0.15`), forcing justification before presentation to creditors.
3. **Unexplained Gap Detection**: Computes calculated deficiency versus director-declared deficiency, isolating unexplained variances (e.g., £35k unexplained gap) that could indicate concealed assets or falsified accounts.

#### Impact
- Eliminates creditor challenges during the virtual meeting / decision procedure.
- Ensures the IP fulfills statutory diligence before publishing the Section 100 report.

---

### Procedural Aim 2: Asset Valuation & Realisation Gap Analysis

#### The Statutory Mandate
Under IA 1986 s.234, the IP is mandated to take into custody and control all property to which the company is entitled. Where assets are written down dramatically before appointment, the office-holder must establish whether write-downs reflect genuine economic obsolescence or an attempt to purchase assets back cheaply through pre-pack or connected vehicles.

#### Product Goals & Mechanics
1. **NBV vs. Liquidation Value Testing**: Audits the fixed asset register, comparing Net Book Value (cost minus accumulated depreciation) against declared market/auction values.
2. **Variance Screening**: Any discrepancy exceeding **20%** (`threshold = 0.20`) is flagged with a required action to obtain independent RICS surveyor certification.
3. **Realisation Uplift Identification**: Distinguishes between distressed write-downs (e.g., specialist WIP) and understated asset values that present dividend upside.

---

### Procedural Aim 3: Preference & Undervalue Avoidance (IA 1986 ss. 238–241, 339, 435)

#### The Statutory Mandate
One of the core duties of an office-holder under SIP 2 is investigating transactions occurring prior to appointment to determine whether company assets were alienated at an undervalue (s.238) or creditors were unfairly preferred (s.239).

#### Product Goals & Mechanics
1. **Consideration Ratio Screening**: Analyzes bank outflows against matched consideration received. Any transaction where consideration ratio is **< 70%** is flagged as a prima facie Transaction at an Undervalue (TUV).
2. **Automated s.435 Connected Party Mapping**: Cross-references shareholders, statutory directors, known relatives, and corporate group entities.
3. **Statutory Window Categorization**:
   - **Primary Window (≤ 2 years / 730 days)**: Standard preference/TUV window with statutory presumption of insolvency for connected persons.
   - **Extended Window (2 to 5 years / 1825 days)**: Applies where transactions involve s.435 connected parties.
4. **Shortfall Recovery Quantification**: Automatically calculates the cash shortfall (`value_given - consideration_received`), establishing the starting claim amount for legal recovery letters.

```mermaid
sequenceDiagram
    autonumber
    actor Bank as Bank Statements (12-60m)
    actor Register as Director & Shareholder Reg
    participant Engine as Nova TUV Engine
    actor Legal as Insolvency Solicitors

    Bank->>Engine: Stream outflows & counterparty data
    Register->>Engine: s.435 Connected party identities
    Engine->>Engine: Calculate Consideration Ratio (Consideration / Amount)
    Engine->>Engine: Check Statutory Lookback Window (2yr vs 5yr)
    alt Ratio < 70% and Connected
        Engine->>Legal: Issue Priority Recovery Demand (£ Value + Statutory Basis)
    else Ratio < 70% Unconnected
        Engine->>Engine: Apply Insolvency Balance Sheet Test
    end
```

---

### Procedural Aim 4: Employee Wage & Pension Trust Protections (Pensions Act 2004 s.88)

#### The Statutory Mandate
Amounts deducted from employee wages for occupational or auto-enrolment pension schemes (e.g. NEST, Now Pensions, The People's Pension) are held in statutory trust. Failing to remit these deductions to the scheme provider constitutes a criminal breach of trust under the Pensions Act 2004 and triggers mandatory reporting to The Pensions Regulator (TPR).

#### Product Goals & Mechanics
1. **Payroll vs. Bank Remittance Audit**: Ingests monthly payroll logs (`pension_deduction`) and searches bank transactions for corresponding transfers to recognized pension schemes within a 45-day window.
2. **Breach Quantification**: Aggregates months where deductions occurred without remittance (e.g. £34,500 over 10 months).
3. **Automated Regulatory Triggers**: Flags the case for mandatory TPR referral under Section 88, preparing supporting data for the Redundancy Payments Service (RPS) preferential claim.

---

### Procedural Aim 5: Estate Cash Handling & Client Money Integrity (SIP 11)

#### The Statutory Mandate
SIP 11 dictates the handling of estate funds:
- Local trading accounts must not remain active post-appointment.
- All funds received must be banked into designated estate accounts within **48 hours**.
- Office holders must hold funds in interest-bearing accounts where material balances are maintained over extended periods.

#### Product Goals & Mechanics
1. **Account Segregation Testing**: Detects active local trading accounts operating post-appointment and flags unswept receipts (e.g. £12,000 unswept balance).
2. **48-Hour Sweep Rule Verification**: Evaluates account logs against sweep rules, preventing Tier A disciplinary fines under Common Sanctions Guidance.
3. **Lost Estate Interest Calculation**: Quantifies the financial cost to unsecured creditors when significant balances (e.g. £420k–£500k) are left in non-interest-bearing accounts over an estimated 18-month liquidation period (calculating ~£15k in lost estate interest).

---

### Procedural Aim 6: COVID Facility Scrutiny & Director Disqualification (CDDA 1986 s.6)

#### The Statutory Mandate
Under Insolvency Service guidance (*Dear IP 98 & 102*), office holders must verify that Bounce Back Loans (BBL) and CBILS facilities were obtained legitimately and applied strictly for the economic benefit of the business, not diverted for personal drawings or dividends.

#### Product Goals & Mechanics
1. **Use-of-Funds Tracing**: Compares declared application purpose ("Working Capital") against immediate post-drawdown bank statement disbursements.
2. **Misuse Isolation**: Detects rapid transfers to directors, personal accounts, or connected holding companies (e.g. £40,000 transferred out within 72 hours of drawdown).
3. **D-Form Conduct Integration**: Flags director disqualification exposure under the Company Directors Disqualification Act 1986 s.6, providing the evidentiary backing for the office holder's statutory conduct submission.

---

### Procedural Aim 7: Proactive Asset Creation — Late Payment of Commercial Debts Act 1998

#### The Statutory Opportunity
Rather than solely investigating historical losses, Nova Accounting actively generates new assets for the estate. Under the *Late Payment of Commercial Debts (Interest) Act 1998*, businesses are legally entitled to:
- Statutory interest at **8.0% + Bank of England Base Rate** on commercial debts paid late.
- Fixed statutory compensation (**£40**, **£70**, or **£100**) per invoice depending on invoice size.

In many failing companies, customers deliberately delayed payments over the preceding 12 months. This statutory interest is an asset belonging to the liquidation estate.

#### Product Goals & Mechanics
1. **Receivables Aging Analysis**: Scans pre-appointment invoice dates, due dates, and bank settlement dates.
2. **Dynamic Statutory Rate Engine**: Calculates exact daily statutory interest (`8% + BoE rate`, e.g., 12.5% p.a.) across overdue debtor portfolios.
3. **Compensation Banding**: Automatically allocates statutory recovery costs across hundreds of late invoices.
4. **Quantified Claim Generation**: In the sample case, transforms standard accounting records into an immediate **£270,000** recovery claim for the estate.

---

## 4. Disciplinary Shielding: Common Sanctions Guidance Alignment

The Insolvency Service's *Common Sanctions Guidance (2016)* outlines standard disciplinary tariffs for regulatory breaches. Nova Accounting’s testing modules are specifically mapped to eliminate liability across all relevant categories:

| Disciplinary Category | Standard Disciplinary Sanction (Tier A / B / C) | How Nova Accounting Eliminates Risk |
| :--- | :--- | :--- |
| **SIP 2: Failure to conduct adequate investigation** | **£7,500** + Reprimand (Tier A)<br/>**£5,000** + Warning (Tier B)<br/>**£1,500** (Tier C) | Executes comprehensive 13-source automated review; provides a full evidential log and court-ready findings report. |
| **SIP 11: Client money handling / segregation breaches** | **£5,000** + Reprimand (Tier A)<br/>**£3,000** (Tier B)<br/>**£1,500** (Tier C) | Automated verification of 48-hour sweeps, detects active local trading accounts, and quantifies interest-bearing status. |
| **Failure to realise assets / pursue claims** | **£7,500** + Severe Reprimand (Tier A)<br/>**£2,000** (Tier B)<br/>**£1,500** (Tier C) | Automatically uncovers s.238/239 undervalue claims, Late Payment Act 1998 interest, and asset revaluation upside. |
| **Pensions remittance oversight** | Statutory TPR referral + Professional conduct enquiry | Matches payroll logs against pension accounts; alerts IP immediately to unremitted funds to enable timely TPR notification. |
| **Failure to report BBL misuse** | **£10,000** fine + Director Disqualification scrutiny | Automated use-of-funds tracing detects non-business diversion, ensuring complete CDDA Section 6 compliance. |
| **SIP 7: Defective financial reporting / SoA mismatch** | **£5,000** + Reprimand (Tier A)<br/>**£2,500** (Tier B)<br/>**£1,000** (Tier C) | Line-by-line SoA reconciliation and deficiency bridge validation ensure zero unexamined balance sheet discrepancies. |

---

## 5. Architectural & Technical Implementation

Nova Accounting is engineered with a modern, high-performance Node.js / SvelteKit / TypeScript stack, designed for both interactive casework and headless high-throughput automation.

```
src/
├── cli/
│   └── index.ts                     # Headless CLI entrypoint (1-to-1 parity with Python)
├── lib/
│   ├── types/                       # Fully typed statutory domain models
│   ├── parsers/                     # Pure isomorphic & Node data ingestion
│   │   ├── csv-parser.ts            # Sanitizes currency signs, brackets, UK dates
│   │   ├── data-loader.ts           # Browser/Universal in-memory parser
│   │   ├── node-loader.ts           # Headless Node filesystem loader
│   │   └── sample-data.ts           # Standard Apex Precision Engineering dataset
│   ├── validators/                  # Schema, presence, and calendar validation
│   ├── analysis/                    # 10 Isolated Domain Engines
│   │   ├── soa-reconciliation.ts
│   │   ├── asset-valuation.ts
│   │   ├── connected-parties.ts
│   │   ├── insolvency-timeline.ts
│   │   ├── tuv-screen.ts
│   │   ├── pension-gaps.ts
│   │   ├── cash-controls.ts
│   │   ├── bbl-review.ts
│   │   ├── late-payment-interest.ts
│   │   ├── prescribed-part.ts
│   │   └── findings-aggregator.ts   # Produces unified executive shopping list
│   ├── excel/                       # Master Spreadsheet Population
│   │   └── template-populator.ts    # ExcelJS populator with merged-cell safety
│   ├── regulatory/                  # Codified Knowledge Base
│   └── components/                  # Svelte 5 Reactive UI Components
└── routes/
    ├── +page.svelte                 # Case Intelligence Dashboard
    ├── report/+page.svelte          # Court & Creditor Ready Findings Report
    ├── methodology/+page.svelte     # 7 Investigation Methodologies & Sanctions Matrix
    ├── roadmap/+page.svelte         # 21 Analysis Ease vs Impact Ranking
    └── api/                         # Headless REST Endpoints
```

### Key Engineering Decisions

1. **Merged-Cell Resilient Spreadsheet Engine**:
   In insolvency working files, headers and summary blocks often span merged cells. Traditional spreadsheet tools throw read-only attribute exceptions when writing to secondary merged coordinates. Nova Accounting's populator detects merged ranges and programmatically writes directly to the range's master cell (`cell.isMerged ? cell.master : cell`), ensuring zero workbook corruption and total formula preservation.

2. **Isomorphic Architecture**:
   All core parsers and calculation engines are written in pure TypeScript without Node runtime dependencies. This allows the exact same business logic to run:
   - On the developer/investigator terminal via CLI (`tsx src/cli/index.ts`).
   - In modern web browsers via SvelteKit client-side state.
   - On serverless/container endpoints via SvelteKit API routes (`/api/populate`).

3. **Fault-Tolerant Ingestion**:
   Insolvency datasets are notoriously messy. The ingestion pipeline gracefully handles negative numbers in brackets `(£45,000)`, stray commas, UK date variations (`DD/MM/YYYY` vs `YYYY-MM-DD`), and missing optional CSVs—yielding descriptive warnings instead of fatal exceptions.

---

## 6. Stakeholder Value Proposition

```mermaid
mindmap
  root((Nova Accounting Value))
    Insolvency Practitioners
      Personal disciplinary protection
      Faster SIP 2 compliance sign-off
      Direct estate realization uplift
    Case Administrators
      Automated reconciliation in seconds
      Pre-populated master Excel workbook
      Actionable shopping list with deadlines
    Creditors & QFCHs
      Transparent deficiency bridge
      Optimized Prescribed Part fund
      Maximized dividend recovery pence/pound
    Regulatory Bodies
      Standardized audit trails
      Evidence-based statutory conduct reporting
      Zero tolerance for client money breaches
```

- **For the Licensed Insolvency Practitioner**:
  Mitigates personal liability under Common Sanctions Guidance. Replaces hours of manual review with an auditable, defensible evidence pack and unlocks substantial fee uplifts via successful contentious recoveries.
- **For Case Teams & Administrators**:
  Eliminates repetitive data collation. Uploading raw case files instantly generates a populated master Excel workbook, a findings summary, and an executive report ready for creditor distribution.
- **For Creditors & Committees**:
  Delivers complete visibility over director conduct, asset gaps, and statutory distributions (including s.176A Prescribed Part allocations), driving higher pence-in-the-pound returns.
- **For Regulators (Insolvency Service, IPA, ICAEW)**:
  Demonstrates compliance with statutory obligations and provides reproducible, transparent audit documentation.

---

## 7. Product Roadmap & Future Horizons

```mermaid
timeline
    title Nova Accounting Product Evolution
    Tier 1 : Core Automation : Ingestion of 13 accounting/bank files : 10 automated investigation engines : Formula-preserving Excel populator : SvelteKit web workspace & CLI
    Tier 2 : Live Public Data APIs : Companies House API officer & PSC cross-checks : HM Land Registry property charge verification : London Gazette insolvency notice monitoring
    Tier 3 : AI & Legal Automation : Automated transaction narrative semantic classification : Automated Section 238 demand letters : Creditor portal integration & online proof of debt
```

### Phase 1: Core Forensic Engine (Delivered)
- Standardized ingestion of 13 accounting, payroll, and banking data formats.
- 10 modular statutory investigation algorithms.
- 10-sheet master spreadsheet template auto-population preserving 190 live formulas.
- Full SvelteKit web interface with interactive tabs and printable Findings Report.
- Standalone Node.js TypeScript CLI runner.

### Phase 2: Public Register & Cross-Information Intelligence (Delivered)
- **Companies House Integration**: Corporate cross-checks for connected directorships, Persons with Significant Control (PSC), charge registration verification, and s.216 phoenix company detection.
- **HM Land Registry Cross-Checks**: Title deed ownership validation, charge priority matching, and detection of company capital improvements on director-owned property (s.238 TUV / unjust enrichment).
- **The London Gazette Monitoring**: Tracking statutory winding-up petitions and automated s.127 void disposition clawback quantification.
- **Bank of England Statutory Rate Calendar**: Dynamic statutory reference rate tracking (1 Jan & 1 Jul) for automated Late Payment Act 1998 interest quantification.

### Phase 3: Automated Legal Demand Generation & AI Classification (Next Release)
- **Legal Demand Automation**: Auto-generation of formal letters of claim under IA 1986 ss.238/239 and Late Payment Act 1998 claims for immediate solicitor dispatch.
- **Natural Language Transaction Tagging**: Machine learning categorization of unlabelled bank narratives to identify hidden directors' drawings and shadow director remuneration.
- **Creditor Transparency Portal**: Secure read-only portal for Creditor Committees to inspect deficiency bridges and real-time realization progress.

---

## 8. Summary & Strategic Impact

Nova Accounting transforms books and records review from an administrative compliance burden into a structured, proactive recovery engine. By uniting statutory rigor, mathematical precision, and modern web architecture, Nova Accounting empowers UK insolvency practitioners to fulfill their professional obligations with total confidence, shield their practices from disciplinary sanctions, and deliver superior returns to the creditors they serve.
