export interface AnalysisPriorityItem {
  rank: number;
  title: string;
  tier: 'Tier 1 (Bank & Accounting)' | 'Tier 2 (Web API)' | 'Tier 3 (Public Records / Scraping)';
  ease: number; // 1-5
  impact: number; // 1-5
  priorityScore: number;
  quickWin: boolean;
  summary: string;
}

export const VENDOR_PRIORITY_ROADMAP: AnalysisPriorityItem[] = [
  {
    rank: 1,
    title: 'Pension Standing Order Check',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 5,
    impact: 5,
    priorityScore: 5.0,
    quickWin: true,
    summary: 'Compare payroll pension deductions directly against bank outgoing standing orders to NEST/Now Pensions.'
  },
  {
    rank: 2,
    title: 'Estate Cash & Client Money Control',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 5,
    impact: 5,
    priorityScore: 5.0,
    quickWin: true,
    summary: 'Audit SIP 11 compliance: active local trading accounts, 48-hour sweep rules, interest-bearing status.'
  },
  {
    rank: 3,
    title: 'COVID Bounce Back Loan (BBL) Audit',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 5,
    impact: 5,
    priorityScore: 5.0,
    quickWin: true,
    summary: 'Screen BBL drawdown against bank transfers to detect personal drawings and director loan repayments.'
  },
  {
    rank: 4,
    title: 'Late Payment of Commercial Debts Statutory Interest',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 4,
    impact: 5,
    priorityScore: 4.6,
    quickWin: true,
    summary: 'Quantify statutory interest (8% + BoE rate) and compensation (£40-£100) on trade debtors overdue >30 days.'
  },
  {
    rank: 5,
    title: 'SoA Reconciliation & Deficiency Bridge',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 4,
    impact: 5,
    priorityScore: 4.6,
    quickWin: true,
    summary: 'Line-by-line comparison between filed balance sheets and SoA with variance testing >15%.'
  },
  {
    rank: 6,
    title: 'Dividend Waterfall & HMRC Secondary Preferential',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 4,
    impact: 5,
    priorityScore: 4.6,
    quickWin: false,
    summary: 'Audit HMRC secondary preferential ranking under Finance Act 2020 and creditor proof distribution.'
  },
  {
    rank: 7,
    title: 'Prescribed Part Fund Calculation (s.176A)',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 4,
    impact: 4,
    priorityScore: 4.0,
    quickWin: false,
    summary: 'Calculate s.176A ring-fenced fund for unsecured creditors from floating charge realisations.'
  },
  {
    rank: 8,
    title: 'Asset Valuation Gap Analysis (NBV vs Market)',
    tier: 'Tier 1 (Bank & Accounting)',
    ease: 3,
    impact: 4,
    priorityScore: 3.6,
    quickWin: false,
    summary: 'Flag fixed asset register items where market liquidation estimate deviates by >20% from Net Book Value.'
  },
  {
    rank: 9,
    title: 'Companies House API Cross-Check',
    tier: 'Tier 2 (Web API)',
    ease: 5,
    impact: 4,
    priorityScore: 4.4,
    quickWin: true,
    summary: 'Live lookup of officer directorships, PSC registers, and filing histories across connected companies.'
  },
  {
    rank: 10,
    title: 'Land Registry Title & Charge Verification',
    tier: 'Tier 2 (Web API)',
    ease: 4,
    impact: 4,
    priorityScore: 4.0,
    quickWin: false,
    summary: 'Verify freehold and leasehold title deeds, charge priority, and connected-party transfer dates.'
  }
];
