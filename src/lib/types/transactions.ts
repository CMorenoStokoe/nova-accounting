export interface BankTransactionRecord {
  transaction_date: string; // YYYY-MM-DD
  account_number?: string;
  counterparty: string;
  description?: string;
  category?: string;
  amount: number;
  direction?: 'in' | 'out' | 'debit' | 'credit';
  consideration_received?: number;
  running_balance?: number;
  connected_party?: string;
  notes?: string;
}

export interface BankAccountRecord {
  account_name: string;
  account_number?: string;
  sort_code?: string;
  bank_name?: string;
  account_type: 'Estate Account' | 'Trading Account' | 'Client Account' | 'Foreign Currency' | string;
  active_post_appointment: 'Y' | 'N';
  interest_bearing: 'Y' | 'N';
  receipts_swept_48hrs: 'Y' | 'N';
  balance_at_appointment?: number;
  current_balance?: number;
  notes?: string;
}

export interface BBLRecord {
  lender: string;
  facility_amount: number;
  amount: number;
  drawdown_date: string;
  declared_turnover?: number;
  declared_use: string;
  actual_use_from_bank_data: string;
  repayment_status: string;
  default_date?: string;
  notes?: string;
}
