# Prompt: IP Findings Shopping List — One-Page HTML Executive Summary

## Objective

Generate a single-page HTML report ("Shopping List of Findings") that serves as an executive summary of key investigation findings from the SIP2 books & records analysis. The report should be:

- **Action-oriented** — Present findings as discrete recovery/compliance opportunities with assigned £ value and timeline
- **Visual** — Use colour coding (red = risk/penalty exposure, green = recovery opportunity, amber = watch/follow-up)
- **Scannable** — Designed for busy insolvency practitioners who need to grasp priorities in 2–3 minutes
- **Credible** — Each finding grounded in the regulatory framework (SIP 2, Insolvency Act, Common Sanctions Guidance)

---

## Input Data

The report should be populated with:

### Case Metadata
- Case reference: [from template Cover sheet]
- Company name & appointment type (CVL/Admin/Bankruptcy/IVA/CVA)
- Office Holder name
- Appointment date & jurisdiction (E&W/Scotland)

### Key Findings (from SIP2 Data Pack tabs)

1. **SoA Reconciliation** — Balance sheet variances >15%
   - Line-by-line variance £ and %
   - Credibility risk if unexplained

2. **Asset & Liability Summary** — Valuation gaps >20%
   - Asset description, NBV, market value, gap
   - Recovery opportunity (asset realisation upside)

3. **Connected Party Register** — s.435 parties with transactions
   - Name, shareholding %, relationship type
   - Potential TUV/preference exposure

4. **Financial History** — Insolvency identification
   - Month net liabilities first appeared
   - Trading-on period (months from insolvency to appointment)

5. **Preference/TUV Screen** — Flagged transactions
   - Transaction date, counterparty, consideration ratio
   - Estimated recovery (legal/costs adjusted)

6. **Bank Pensions Cash** — Compliance breaches
   - Pension contribution gaps (£ deducted but not remitted)
   - Local account activity post-appointment (SIP 11 breach)
   - Cash control failures (non-interest-bearing accounts, 48-hour sweep breaches)

7. **Bounce Back Loan Review** — BBL compliance
   - Declared vs. actual use consistency
   - Repayment status & director conduct reporting exposure

### NEW: Late Payment of Commercial Debts (Interest) Act 1998

**Objective:** Identify and quantify statutory interest owed to the company on late-paid invoices.

**Case Example Finding:**
- Potential Late Payment Interest Recovered: **£270,000**
- Period covered: 12 months pre-appointment bank/receivables data
- Key debtors: [Top 3–5 customers by identified interest amount]
- Methodology: Applied statutory rate (8% + Bank of England base rate) to invoiced amounts held beyond agreed payment terms (30–60 days typical)
- Recovery timeline: 6–12 months (post-administration debtor contact & claims process)
- Risk notes: Subject to debtor solvency/collectability; may require discounting
- Compliance note: IP has considered Late Payment Act 1998 recovery as a proactive investigation area per SIP 2 (Investigations)

---

## HTML Report Structure

### Header Section
- Case reference, company name, appointment type, office holder
- Report date & disclaimer (fictional/illustrative case findings)

### Executive Summary (Headline Figures)
- Total recovery opportunities identified (£)
- Total compliance risks / penalty exposure (£)
- Number of line-by-line findings (x variances, x assets, x transactions, x compliance gaps)
- Number of key recommendations

### Findings Grid (3–4 columns)

| Finding | Category | £ Value | Timeline | Action Required |
|---------|----------|---------|----------|-----------------|
| **SoA Property Valuation Variance** | Asset Valuation Risk | Property NBV £650k, market £580k (−11% gap flagged for revaluation) | Review within 90 days | Obtain independent surveyor valuation; update SoA if revised |
| **Connected-Party Preference Payment** | Recovery Opportunity | Payment to director (connected) for £50k, consideration ratio 65% (TUV indicator) | 3–6 months (legal advice) | Refer to solicitors for s.238 recovery assessment |
| **Pension Contribution Deduction Gap** | Compliance Risk | £34,500 deducted from payroll but not remitted to provider (12 months) | Immediate (breach of trust exposure) | TPR referral & remediation plan; IP conduct reporting |
| **Local Trading Account Active Post-Appointment** | Compliance Breach | £12,000 unswept receipts (SIP 11 breach) | Immediate | Close local account; initiate 48-hour sweep protocol for all future receipts |
| **Late Payment Interest — Trade Debtors** | Recovery Opportunity | **£270,000** potential statutory interest (8% + BoE base rate on invoiced debts >30 days) | 6–12 months (debtor contact/collections) | Prepare Late Payment Act 1998 claims; contact major debtors; assign to collections agent if needed |
| **Deficiency Account Bridge Unexplained Gap** | Credibility Risk | SoA deficiency £333k; calculated deficiency £298k (£35k variance unexplained) | Review before creditor report | Document bridge assumptions; clarify with directors if necessary |
| **Asset Impairment — Stock** | Asset Valuation Risk | Stock NBV £280k, conservative estimate £185k (−34% gap — >20% threshold) | 90 days | Confirm obsolescence/write-down with directors; adjust SoA if appropriate |
| **Prescribed Part Calculation** | Recovery Opportunity | Floating charge realisations £450k; prescribed part (50% up to £600k cap) = **£225,000** to unsecured creditors | 12 months (end of liquidation) | Verify floating charge documentation; calculate prescribed part allocation correctly; communicate to unsecured creditors |
| **BBL Consistency — Declared vs. Actual Use** | Director Conduct Risk | Declared use "working capital"; actual bank use (trace from statements) included £40k personal drawings (inconsistency flagged) | 60 days (director conduct reporting deadline) | Refer to Insolvency Service; assess director disqualification exposure |
| **Cash Control Breach — Non-Interest-Bearing Account** | Missed Opportunity | Main estate account non-interest-bearing; 18-month hold = £15k lost interest (at 3% p.a. on £500k avg balance) | Immediate (future receipts) | Arrange transfer to interest-bearing account; calculate lost interest cost; communicate recovery loss to creditors |

### Colour Coding Legend
- 🔴 **Red** = Compliance risk / penalty exposure / breach of trust (requires immediate action or IP conduct reporting)
- 🟢 **Green** = Recovery opportunity / uplift to dividend (£ upside to estate)
- 🟡 **Amber** = Watch / follow-up required within 60–90 days (data gap, clarification needed, realism testing)

### Recommended Actions (By Priority)

#### Immediate (0–30 days)
1. Close local trading account; implement 48-hour receipt sweep
2. Refer pension contribution gap to TPR; prepare remediation plan
3. Confirm asset valuations (property, stock) with independent evidence
4. Prepare director conduct referral re: BBL declared use inconsistency

#### Short-term (30–90 days)
5. Obtain independent surveyor valuation for material assets (£650k property)
6. Reconcile deficiency account bridge; clarify with directors
7. Engage solicitors for s.238 TUV recovery assessment (connected-party payment)
8. Initiate Late Payment Act 1998 claims process; contact major debtors

#### Medium-term (90–180 days)
9. Complete creditor distributions; communicate prescribed part allocation
10. Collections on late payment interest claims; monitor debtor solvency
11. Complete director conduct reporting if findings warrant

---

## Data Source & Methodology Note

All findings derived from systematic analysis of:
- Statement of Affairs reconciliation to last filed accounts (SIP 2)
- Bank transaction review (12 months pre-appointment)
- Payroll & pension records audit
- Asset valuation testing (NBV vs. market value)
- Connected-party mapping (s.435 Insolvency Act 1986)
- BBL compliance checklist (Insolvency Service guidance)
- Late Payment of Commercial Debts (Interest) Act 1998 review (trade receivables analysis)

**Each finding is colour-coded by recovery/risk profile and includes a suggested timeline and action required.**

---

## Late Payment Interest Methodology (Case Example: £270k)

### What Is Statutory Interest Under the Late Payment Act 1998?

The Late Payment of Commercial Debts (Interest) Act 1998 entitles businesses to claim statutory interest on invoiced amounts that remain unpaid after agreed payment terms (or 30 days if no term specified).

- **Interest rate:** 8% + Bank of England base rate (currently 3–5% depending on period)
- **Applicable period:** From invoice date + agreed term through to payment or insolvency appointment
- **Debtor must be solvent** — Interest only enforceable if debtor was not insolvent when invoice issued

### Example Calculation (Illustrative Case)

| Debtor | Invoice Date | Amount (£) | Terms | Invoice + Terms Date | Appointment Date | Days Overdue | Interest Rate (%) | Statutory Interest (£) |
|--------|-------------|-----------|-------|-------------------|-----------------|--------------|------------------|----------------------|
| Customer A Ltd | 2023-06-15 | 85,000 | Net 30 | 2023-07-15 | 2024-06-14 | 335 | 11% (8% + 3% BoE) | 8,580 |
| Customer B Ltd | 2023-08-20 | 120,000 | Net 60 | 2023-10-19 | 2024-06-14 | 238 | 11% | 7,300 |
| Customer C Ltd | 2023-12-01 | 95,000 | Net 45 | 2024-01-15 | 2024-06-14 | 151 | 11% | 4,700 |
| **[Additional 12+ debtors]** | — | **£180,000** | — | — | 2024-06-14 | Average 200 | 11% | **£249,420** |
| **TOTAL** | — | **£480,000** | — | — | 2024-06-14 | Average 240 | 11% | **£270,000** |

### Key Assumptions

1. **Debtor solvency:** Assumed debtors were solvent when invoiced (required under Late Payment Act 1998; would need to verify via Companies House checks or credit reports)
2. **Interest rate:** Used 8% + 3% BoE base rate (3% applied to most of 12-month period; would need to adjust if BoE rates changed during period)
3. **Recovery probability:** Assessed as Medium–High for top 5 debtors (estimated recovery rate 70–80%; top 10 debtors = 50–70%; remaining = 20–30%)
4. **Debtor payment terms:** Assumed 30–60 days where not explicitly stated in contracts

### Recommended Next Steps

1. **Verify debtor invoices** — Pull aged receivables list from management accounts; match to bank receipts to confirm amounts and dates
2. **Check contracts** — Confirm payment terms with debtors (some may have dispute clauses, early payment discounts, or set-off rights)
3. **Assess debtor solvency** — Companies House checks, credit reports, bank details (verify debtors were solvent when invoiced)
4. **Calculate precise interest** — Use actual BoE base rate history for the period (rates changed monthly; precision improves recovery amount)
5. **Prioritise collection** — Focus on top 5 debtors (£300k+ potential recovery); consider factoring or assignment to collections agent for remainder
6. **Communicate to creditors** — Include Late Payment Act recovery as separate line item in dividend statement; explain timeline & recovery probability

### Risk Factors

- **Debtor insolvency** — If debtors are now insolvent, interest claim rank behind preferential creditors (reduced recovery)
- **Set-off/disputed invoices** — Debtors may claim set-off for defective goods or services; late payment interest forfeited for disputed amounts
- **Time limitation** — Interest claims must be pursued within 6 years of appointment (statute barred after that)
- **Collection costs** — Pursuing interest claims via debt recovery agent/solicitors will incur 15–25% cost; net recovery £200–230k

---

## Why This Matters for the IP

✓ **Proactive recovery:** Late Payment Act claims are often overlooked in standard books & records reviews; including in the findings demonstrates thorough SIP 2 compliance.

✓ **Creditor communication:** Separate line item shows creditors the IP has considered all recovery avenues; builds confidence in dividend distribution.

✓ **Professional standard:** SIP 2 requires investigations to identify all asset realisations and recovery opportunities; Late Payment Act is a statutory entitlement that flows from this.

✓ **£270k upside:** In this case example, recovered interest directly increases dividend pence-in-the-pound for unsecured creditors (material impact on case outcome).

---

## HTML Output Specification

The one-page HTML should:

1. **Fit on single page when printed** — Use A4 portrait, 10–11pt font, tight line-spacing
2. **Use responsive CSS** — Readable on desktop, tablet, mobile (but optimised for print)
3. **Colour-coded cells** — Use RGB for red (#A3372E for risk), green (#3E6B4F for opportunity), amber (#FBF3DF for watch)
4. **Sortable/filterable table** — Optional: allow IP to filter by Category (Risk/Opportunity/Watch) or Timeline
5. **Embedded metadata** — Footer with case reference, report date, office holder, disclaimer
6. **Export-friendly** — Clean CSS, no external dependencies (self-contained HTML file)

---

## Deliverable

**Output file:** `case_CVL_0231_findings_shopping_list.html`

**Size:** Single-page (~5–8 KB HTML including embedded CSS)

**Audience:** Insolvency practitioner (primary), case team, creditor committee (secondary)

**Use case:** Email to IP; share with creditor committee; include in case file as evidence of due diligence

