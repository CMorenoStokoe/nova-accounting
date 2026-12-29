export interface PayrollRecord {
  month: string; // YYYY-MM
  employee_count?: number;
  gross_pay?: number;
  pension_deduction: number;
  employer_pension?: number;
  paye_nic_deduction?: number;
  net_pay?: number;
  payment_date?: string;
  notes?: string;
}

export interface PensionGapResult {
  month: string;
  deduction: number;
  traced: 'Y' | 'N';
  matched_amount?: number;
  matched_date?: string;
  provider_matched?: string;
  flag: string;
  action_required: string;
}
