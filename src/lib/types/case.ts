export type AppointmentType = 'CVL' | 'Administration' | 'Bankruptcy' | 'IVA' | 'CVA' | 'MVL' | 'Compulsory';
export type Jurisdiction = 'E&W' | 'Scotland' | 'NI';

export interface CaseMetadata {
  case_reference: string;
  company_name: string;
  office_holder_name: string;
  appointment_type: AppointmentType;
  appointment_date: string; // YYYY-MM-DD
  jurisdiction: Jurisdiction;
  sector?: string;
  previous_turnover?: number;
  estimated_unsecured_debt?: number;
  report_date?: string;
  notes?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
  file?: string;
  row?: number;
}

import type { FiledAccountLine, StatementOfAffairsLine, TrialBalanceLine, DeficiencyBridgeLine, MonthlyFinancialLine } from './accounts';
import type { FixedAssetRecord } from './assets';
import type { BankTransactionRecord, BankAccountRecord, BBLRecord } from './transactions';
import type { PayrollRecord } from './payroll';
import type { ShareholderRecord, DirectorRecord } from './parties';

export interface RawCaseFiles {
  metadata?: CaseMetadata;
  filedAccounts: FiledAccountLine[];
  statementOfAffairs: StatementOfAffairsLine[];
  trialBalance: TrialBalanceLine[];
  deficiencyBridge: DeficiencyBridgeLine[];
  fixedAssets: FixedAssetRecord[];
  monthlyFinancials: MonthlyFinancialLine[];
  bankTransactions: BankTransactionRecord[];
  payroll: PayrollRecord[];
  shareholderRegister: ShareholderRecord[];
  directorRegister: DirectorRecord[];
  bbl?: BBLRecord;
  bankAccounts: BankAccountRecord[];
}

