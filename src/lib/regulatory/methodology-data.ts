export interface ProceduralAreaMethodology {
  id: string;
  name: string;
  dataRequired: string[];
  calculationTesting: string;
  keyMetrics: string[];
  riskAndRecovery: string;
  statutoryBasis: string;
}

export const PROCEDURAL_METHODOLOGIES: ProceduralAreaMethodology[] = [
  {
    id: 'cvl-s100',
    name: 'CVL Section 100 Procedure',
    dataRequired: ['Statement of Affairs', 'Last filed accounts (2-3 yrs)', 'Asset valuations', 'Shareholder register'],
    calculationTesting: 'SoA reconciliation, deficiency bridge, line-by-line variance analysis >15%, asset valuation gap >20%.',
    keyMetrics: ['Reconciliation variance (%)', 'Connected-party exposure (£)', 'Unexplained deficiency (£)'],
    riskAndRecovery: 'Deficiency unexplained → creditor challenge, asset gaps → reduced dividend, connected transactions → s.238/239 recovery.',
    statutoryBasis: 'Insolvency Act 1986 s.100; SIP 2 (Investigations)'
  },
  {
    id: 'all-case-admin',
    name: 'All Case Administration & Cash Controls',
    dataRequired: ['Bank statements (all accounts)', 'CT600 tax returns', 'CH filings', 'Payroll & PAYE/NIC logs'],
    calculationTesting: 'Client money segregation audit, 48-hour sweep adherence, interest-bearing verification, statutory filing calendar.',
    keyMetrics: ['Receipts swept in 48h (%)', 'Avoidable lost interest (£)', 'Local account balance post-appt (£)'],
    riskAndRecovery: 'SIP 11 disciplinary sanction (Tier A £5,000); lost interest deprives creditors; unsegregated client money breaches fiduciary duty.',
    statutoryBasis: 'SIP 11 (Handling of Funds); Insolvency Regulations 1994'
  },
  {
    id: 'distributions',
    name: 'Distributions & Prescribed Part',
    dataRequired: ['Creditor claims register', 'HMRC secondary pref proofs', 'Floating charge documentation', 'Fixed charge accounts'],
    calculationTesting: 'HMRC secondary preferential ranking, s.176A prescribed part waterfall (50% first £10k, 20% remainder up to cap).',
    keyMetrics: ['Admitted claims (£)', 'Prescribed part available (£)', 'Pence in the pound dividend'],
    riskAndRecovery: 'Misclassified claims require dividend clawback; omitted prescribed part leaves IP personally liable to unsecured creditors.',
    statutoryBasis: 'Insolvency Act 1986 s.176A; Insolvency Rules 2016'
  },
  {
    id: 'reporting-progression',
    name: 'Reporting & Progression (Scotland & E&W)',
    dataRequired: ['Receipts & Payments accounts', 'Bank statements', 'Fee approvals', 'Realisation schedules'],
    calculationTesting: 'R&P to bank reconciliation, remuneration apportionment by period, progression milestones.',
    keyMetrics: ['R&P variance (£)', 'Realisation rate (%)', 'Fees as % of realisations'],
    riskAndRecovery: 'R&P mismatch halts filing; disciplinary warning for misleading reporting under SIP 7.',
    statutoryBasis: 'SIP 7 (Preparation of Insolvency R&P Accounts)'
  },
  {
    id: 'iva-cva-review',
    name: 'IVA / CVA Proposal Review',
    dataRequired: ['Income & Expenditure statement', 'Bank statements (6-12m)', 'Tax returns', 'Comparator liquidation outcome'],
    calculationTesting: 'Income verification, discretionary vs essential expenditure audit, disposable income stress testing.',
    keyMetrics: ['Monthly disposable income (£)', 'Discretionary spend detected (£)', 'Proposal duration'],
    riskAndRecovery: 'Understated disposable income breaches SIP 3.1/3.2; proposal default within 12 months.',
    statutoryBasis: 'SIP 3.1 / 3.2 (Individual Voluntary Arrangements)'
  },
  {
    id: 'pensions-bank-checks',
    name: 'Pensions & Employee Deductions',
    dataRequired: ['12 months payroll summaries', 'Bank transaction export', 'Pension provider schedule'],
    calculationTesting: 'Matching payroll pension deductions against bank remittances to NEST/Now/etc. with 14-day tolerance.',
    keyMetrics: ['Unremitted deduction months (count)', 'Total unremitted pension (£)', 'Cessation vs trade gap (days)'],
    riskAndRecovery: 'Unremitted deductions constitute criminal breach of trust; mandatory The Pensions Regulator (TPR) referral.',
    statutoryBasis: 'Pensions Act 2004 s.88; Common Sanctions Guidance'
  },
  {
    id: 'admin-proposals-soa',
    name: 'Administration Proposals & SoA',
    dataRequired: ['Statement of Affairs', 'Filed accounts', 'Asset registers', 'Lease contracts'],
    calculationTesting: 'Completeness testing, asset valuation bridge, leasehold liability review, trading feasibility.',
    keyMetrics: ['SoA completeness (%)', 'Asset write-downs >20%', 'Deficiency as % of turnover'],
    riskAndRecovery: 'Material assets omitted trigger creditor challenge; over-optimistic valuations threaten administration extension.',
    statutoryBasis: 'Insolvency Act 1986 Schedule B1; SIP 2'
  }
];
