export type LineItemCategory =
  | 'fixed_assets'
  | 'current_assets'
  | 'current_liabilities'
  | 'non_current'
  | 'equity';

export interface FiledAccountLine {
  year: string; // YYYY-MM-DD
  line_item: string;
  line_item_category: LineItemCategory | string;
  amount: number;
}

export interface StatementOfAffairsLine {
  line_item: string;
  line_item_category: LineItemCategory | string;
  amount: number;
  valuation_method?: string;
  notes?: string;
}

export interface TrialBalanceLine {
  nominal_code: string;
  account_name: string;
  category: string;
  debit: number;
  credit: number;
  net: number;
}

export interface DeficiencyBridgeLine {
  component: string;
  amount: number;
  explanation?: string;
}

export interface MonthlyFinancialLine {
  month: string; // YYYY-MM
  turnover: number;
  cost_of_sales?: number;
  gross_profit?: number;
  overhead_costs?: number;
  net_pl: number;
  net_assets_liabilities: number;
  cash_balance: number;
  creditor_stretch_days?: number;
}
