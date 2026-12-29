export interface SoAVarianceResult {
  line_item: string;
  category?: string;
  filed_amount: number;
  soa_amount: number;
  variance_amount: number;
  variance_pct: number;
  flag: string;
  narrative?: string;
}

export interface TUVFlagResult {
  txn_date: string;
  counterparty: string;
  connected: 'Y' | 'N';
  days_pre_appt: number;
  window: string;
  value_given: number;
  consideration_received: number;
  shortfall: number;
  ratio_pct: number;
  flag: string;
  legal_basis: string;
  recovery_potential: number;
}

export interface CashControlResult {
  account_name: string;
  account_type: string;
  active_post_appt: 'Y' | 'N';
  balance_at_appt: number;
  interest_bearing: 'Y' | 'N';
  swept_48hrs: 'Y' | 'N';
  lost_interest_est?: number;
  flag: string;
  breach_details: string[];
}

export interface BBLAnalysisResult {
  lender: string;
  drawdown_date: string;
  amount: number;
  declared_use: string;
  actual_use: string;
  consistent: 'Y' | 'N';
  repayment_status: string;
  misuse_amount_est?: number;
  flag: string;
  director_conduct_risk: string;
}

export interface LatePaymentDebtorResult {
  debtor_name: string;
  invoice_ref?: string;
  invoice_amount: number;
  due_date: string;
  paid_date?: string;
  days_overdue: number;
  statutory_interest: number;
  statutory_compensation: number;
  total_claim: number;
}

export interface LatePaymentSummaryResult {
  total_statutory_interest: number;
  total_statutory_compensation: number;
  grand_total_claim: number;
  debtor_count: number;
  top_debtors: LatePaymentDebtorResult[];
  compliance_note: string;
}

export type FindingCategory =
  | 'Recovery Opportunity'
  | 'Asset Valuation Risk'
  | 'Compliance Risk'
  | 'Compliance Breach'
  | 'Director Conduct Risk'
  | 'Credibility Risk'
  | 'Missed Opportunity';

export type FindingPriority = 'Red' | 'Green' | 'Amber';

export interface FindingItem {
  id: string;
  title: string;
  category: FindingCategory;
  priority: FindingPriority;
  value_amount?: number;
  value_display: string;
  timeline: string;
  statutory_basis: string;
  detail: string;
  action_required: string;
}

export interface InvestigationSummary {
  case_reference: string;
  company_name: string;
  office_holder: string;
  appointment_date: string;
  appointment_type: string;
  jurisdiction: string;
  total_recoveries_identified: number;
  total_compliance_risks_exposure: number;
  findings: FindingItem[];
  insolvency_window: {
    month_index: number;
    month_name: string;
    trading_on_months: number;
  };
  metrics: {
    soa_variances_count: number;
    asset_gaps_count: number;
    connected_parties_count: number;
    tuv_flags_count: number;
    pension_gaps_count: number;
    cash_control_breaches_count: number;
    bbl_misuse_flag: boolean;
    late_payment_interest_total: number;
    land_registry_discrepancies_count?: number;
    s127_void_dispositions_count?: number;
    phoenix_entity_count?: number;
  };
}
