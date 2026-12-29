import type {
  CaseMetadata,
  FiledAccountLine,
  StatementOfAffairsLine,
  TrialBalanceLine,
  DeficiencyBridgeLine,
  FixedAssetRecord,
  MonthlyFinancialLine,
  BankTransactionRecord,
  PayrollRecord,
  ShareholderRecord,
  DirectorRecord,
  BBLRecord,
  BankAccountRecord,
  LatePaymentDebtorResult
} from '../types';

export const SAMPLE_CASE_METADATA: CaseMetadata = {
  case_reference: 'CVL-2023-0231',
  company_name: 'Apex Precision Engineering Ltd',
  office_holder_name: 'J. Smith FIP (Senior IP)',
  appointment_type: 'CVL',
  appointment_date: '2023-06-15',
  jurisdiction: 'E&W',
  sector: 'Precision Engineering & Component Manufacturing',
  previous_turnover: 1520000,
  estimated_unsecured_debt: 485000,
  report_date: '2026-10-13',
  notes: 'CVL appointment following creditor demand. Creditors voluntary liquidation governed by SIP 2.'
};

export const SAMPLE_FILED_ACCOUNTS: FiledAccountLine[] = [
  { year: '2022-12-31', line_item: 'Fixed assets - freehold property', line_item_category: 'fixed_assets', amount: 650000 },
  { year: '2022-12-31', line_item: 'Fixed assets - plant & machinery', line_item_category: 'fixed_assets', amount: 155000 },
  { year: '2022-12-31', line_item: 'Fixed assets - motor vehicles', line_item_category: 'fixed_assets', amount: 35000 },
  { year: '2022-12-31', line_item: 'Stock & work in progress', line_item_category: 'current_assets', amount: 280000 },
  { year: '2022-12-31', line_item: 'Trade debtors', line_item_category: 'current_assets', amount: 195000 },
  { year: '2022-12-31', line_item: 'Cash at bank', line_item_category: 'current_assets', amount: 67800 },
  { year: '2022-12-31', line_item: 'Trade creditors', line_item_category: 'current_liabilities', amount: 290000 },
  { year: '2022-12-31', line_item: 'Bank overdraft & loans', line_item_category: 'current_liabilities', amount: 85000 },
  { year: '2022-12-31', line_item: 'HMRC (VAT / PAYE / CT)', line_item_category: 'current_liabilities', amount: 48500 },
  { year: '2022-12-31', line_item: 'Directors loan account', line_item_category: 'non_current', amount: 45000 },
  { year: '2022-12-31', line_item: 'Retained earnings (deficit)', line_item_category: 'equity', amount: -98000 }
];

export const SAMPLE_STATEMENT_OF_AFFAIRS: StatementOfAffairsLine[] = [
  { line_item: 'Fixed assets - freehold property', line_item_category: 'fixed_assets', amount: 580000, valuation_method: 'Desktop Valuation' },
  { line_item: 'Fixed assets - plant & machinery', line_item_category: 'fixed_assets', amount: 92000, valuation_method: 'Auctioneer forced sale' },
  { line_item: 'Fixed assets - motor vehicles', line_item_category: 'fixed_assets', amount: 18000, valuation_method: 'CAP Guide residual' },
  { line_item: 'Stock & work in progress', line_item_category: 'current_assets', amount: 185000, valuation_method: 'Obsolescence discount (34%)' },
  { line_item: 'Trade debtors', line_item_category: 'current_assets', amount: 142000, valuation_method: 'Estimated doubtful provision' },
  { line_item: 'Cash at bank', line_item_category: 'current_assets', amount: 18500, valuation_method: 'Bank statement at appt' },
  { line_item: 'Trade creditors', line_item_category: 'current_liabilities', amount: 335000, valuation_method: 'Statements received' },
  { line_item: 'Bank overdraft & loans', line_item_category: 'current_liabilities', amount: 95000, valuation_method: 'Bank claim' },
  { line_item: 'HMRC (VAT / PAYE / CT)', line_item_category: 'current_liabilities', amount: 84500, valuation_method: 'HMRC secondary pref claim' },
  { line_item: 'Directors loan account', line_item_category: 'non_current', amount: 50000, valuation_method: 'Overdrawn DLA' },
  { line_item: 'Retained earnings (deficit)', line_item_category: 'equity', amount: -333000, valuation_method: 'Estimated deficiency' }
];

export const SAMPLE_TRIAL_BALANCE: TrialBalanceLine[] = [
  { nominal_code: '0010', account_name: 'Freehold Property', category: 'Fixed Assets', debit: 650000, credit: 0, net: 650000 },
  { nominal_code: '0020', account_name: 'Plant and Machinery', category: 'Fixed Assets', debit: 120000, credit: 0, net: 120000 },
  { nominal_code: '1000', account_name: 'Stock and WIP', category: 'Current Assets', debit: 280000, credit: 0, net: 280000 },
  { nominal_code: '1100', account_name: 'Trade Debtors', category: 'Current Assets', debit: 195000, credit: 0, net: 195000 },
  { nominal_code: '1200', account_name: 'Bank Current Account', category: 'Current Assets', debit: 18500, credit: 0, net: 18500 },
  { nominal_code: '2000', account_name: 'Trade Creditors', category: 'Current Liabilities', debit: 0, credit: 335000, net: -335000 },
  { nominal_code: '2100', account_name: 'Bank Overdraft & Loans', category: 'Current Liabilities', debit: 0, credit: 95000, net: -95000 },
  { nominal_code: '2200', account_name: 'PAYE and NIC Payable', category: 'Current Liabilities', debit: 0, credit: 34500, net: -34500 },
  { nominal_code: '2210', account_name: 'VAT Liability', category: 'Current Liabilities', debit: 0, credit: 50000, net: -50000 },
  { nominal_code: '3000', account_name: 'Directors Loan Account', category: 'Non-Current Assets', debit: 50000, credit: 0, net: 50000 },
  { nominal_code: '4000', account_name: 'Retained Earnings Deficit', category: 'Equity', debit: 0, credit: 799000, net: -799000 }
];

export const SAMPLE_DEFICIENCY_BRIDGE: DeficiencyBridgeLine[] = [
  { component: 'Net Assets per last filed accounts (2022-12-31)', amount: -98000, explanation: 'Starting balance sheet deficit' },
  { component: 'Trading losses pre-appointment (6 months)', amount: -75000, explanation: 'Severe revenue drop Q1 2023' },
  { component: 'Fixed asset write-downs (Property & Plant)', amount: -95000, explanation: 'Forced sale / auction discounts' },
  { component: 'Stock obsolescence write-down', amount: -95000, explanation: 'Specialised WIP unsellable' },
  { component: 'Debtor bad debt provisions', amount: -53000, explanation: 'Uncollectible disputed receivables' },
  { component: 'HMRC interest & penalties', amount: -17000, explanation: 'Late filing surcharges' },
  { component: 'Unexplained bridge gap', amount: 35000, explanation: 'FLAG: Discrepancy between calculated & SoA deficiency' }
];

export const SAMPLE_FIXED_ASSETS: FixedAssetRecord[] = [
  { asset_tag: 'FA-001', description: 'Freehold Workshop & Offices, Unit 4', category: 'Property', cost: 720000, net_book_value: 650000, market_value: 580000, valuer_basis: 'Surveyor market estimate' },
  { asset_tag: 'FA-002', description: 'CNC 5-Axis Milling Machine (Mazan 3000)', category: 'Plant & Machinery', cost: 110000, net_book_value: 75000, market_value: 45000, valuer_basis: 'Forced liquidation auction' },
  { asset_tag: 'FA-003', description: 'Hydraulic Stamping Press (400 Ton)', category: 'Plant & Machinery', cost: 65000, net_book_value: 45000, market_value: 22000, valuer_basis: 'Scrap/removal basis' },
  { asset_tag: 'FA-004', description: 'Delivery Vans (Mercedes Sprinter x2)', category: 'Motor Vehicles', cost: 42000, net_book_value: 25000, market_value: 18000, valuer_basis: 'Glass Guide trade' },
  { asset_tag: 'FA-005', description: 'Custom Tooling & Precision Die Sets', category: 'Tooling', cost: 50000, net_book_value: 35000, market_value: 5000, valuer_basis: 'Customer-specific tooling write-down' }
];

export const SAMPLE_MONTHLY_FINANCIALS: MonthlyFinancialLine[] = [
  { month: '2022-07', turnover: 135000, net_pl: 8500, net_assets_liabilities: 45000, cash_balance: 62000 },
  { month: '2022-08', turnover: 128000, net_pl: 5200, net_assets_liabilities: 42000, cash_balance: 58000 },
  { month: '2022-09', turnover: 132000, net_pl: 4100, net_assets_liabilities: 38000, cash_balance: 51000 },
  { month: '2022-10', turnover: 120000, net_pl: -3400, net_assets_liabilities: 29000, cash_balance: 44000 },
  { month: '2022-11', turnover: 115000, net_pl: -8200, net_assets_liabilities: 18000, cash_balance: 39000 },
  { month: '2022-12', turnover: 108000, net_pl: -15400, net_assets_liabilities: 2100, cash_balance: 31000 },
  { month: '2023-01', turnover: 89000, net_pl: -24500, net_assets_liabilities: -18500, cash_balance: 24000 }, // Insolvency point!
  { month: '2023-02', turnover: 82000, net_pl: -18900, net_assets_liabilities: -37400, cash_balance: 19000 },
  { month: '2023-03', turnover: 91000, net_pl: -16200, net_assets_liabilities: -53600, cash_balance: 14500 },
  { month: '2023-04', turnover: 76000, net_pl: -22100, net_assets_liabilities: -75700, cash_balance: 11000 },
  { month: '2023-05', turnover: 64000, net_pl: -28400, net_assets_liabilities: -104100, cash_balance: 8500 },
  { month: '2023-06', turnover: 32000, net_pl: -19800, net_assets_liabilities: -123900, cash_balance: 18500 }
];

export const SAMPLE_SHAREHOLDERS: ShareholderRecord[] = [
  { name: 'John Henderson', shareholding_pct: 60, share_class: 'Ordinary A', relationship: 'Director & Majority Shareholder' },
  { name: 'Sarah Henderson', shareholding_pct: 25, share_class: 'Ordinary B', relationship: 'Spouse of Director (s.435 connected)' },
  { name: 'Henderson Engineering Holdings Ltd', shareholding_pct: 15, share_class: 'Ordinary C', relationship: 'Common Director (s.435 connected)' }
];

export const SAMPLE_DIRECTORS: DirectorRecord[] = [
  { name: 'John Henderson', role: 'Managing Director', appointment_date: '2014-04-01', shares_held_pct: 60, disqualified: 'N' },
  { name: 'Mark Roberts', role: 'Technical Director', appointment_date: '2018-09-15', shares_held_pct: 0, disqualified: 'N' }
];

export const SAMPLE_BANK_TRANSACTIONS: BankTransactionRecord[] = [
  { transaction_date: '2023-05-18', counterparty: 'John Henderson', description: 'Consulting & Equipment settlement', amount: 50000, consideration_received: 32500, direction: 'out', connected_party: 'Y', notes: 'Consideration ratio 65% (<70% TUV threshold)' },
  { transaction_date: '2023-04-12', counterparty: 'Henderson Engineering Holdings Ltd', description: 'Management recharge', amount: 28000, consideration_received: 10000, direction: 'out', connected_party: 'Y', notes: 'Consideration ratio 35.7% (High TUV risk)' },
  { transaction_date: '2023-03-25', counterparty: 'Barclays BBL Account', description: 'Loan Drawdown transfer', amount: 50000, consideration_received: 50000, direction: 'in' },
  { transaction_date: '2023-03-28', counterparty: 'John Henderson Personal Acc', description: 'Shareholder loan repayment', amount: 40000, consideration_received: 0, direction: 'out', connected_party: 'Y', notes: 'BBL misuse trace — funds diverted immediately' },
  { transaction_date: '2023-01-20', counterparty: 'NEST Pension Scheme', description: 'Pension Contribution Dec 2022', amount: 2875, consideration_received: 2875, direction: 'out' },
  { transaction_date: '2023-02-22', counterparty: 'NEST Pension Scheme', description: 'Pension Contribution Jan 2023', amount: 2875, consideration_received: 2875, direction: 'out' },
  { transaction_date: '2023-05-02', counterparty: 'HMRC PAYE', description: 'Late PAYE payment', amount: 14200, consideration_received: 14200, direction: 'out' }
];

export const SAMPLE_PAYROLL: PayrollRecord[] = [
  { month: '2022-07', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2022-08', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2022-09', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2022-10', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2022-11', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2022-12', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2023-01', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2023-02', gross_pay: 38000, pension_deduction: 2875, net_pay: 27500 },
  { month: '2023-03', gross_pay: 36000, pension_deduction: 2875, net_pay: 26100 }, // Pension deducted but untraced in bank!
  { month: '2023-04', gross_pay: 36000, pension_deduction: 2875, net_pay: 26100 }, // Untraced
  { month: '2023-05', gross_pay: 34000, pension_deduction: 2875, net_pay: 24700 }, // Untraced
  { month: '2023-06', gross_pay: 28000, pension_deduction: 2875, net_pay: 20400 }  // Untraced
];

export const SAMPLE_BANK_ACCOUNTS: BankAccountRecord[] = [
  {
    account_name: 'Apex Precision Main Trading',
    account_type: 'Trading Account',
    active_post_appointment: 'Y',
    interest_bearing: 'N',
    receipts_swept_48hrs: 'N',
    balance_at_appointment: 12000,
    current_balance: 14500,
    notes: 'SIP 11 BREACH: Trading account remained active post-appointment; £12,000 unswept receipts not transferred to estate account within 48 hours.'
  },
  {
    account_name: 'Apex Precision Insolvency Estate Account',
    account_type: 'Estate Account',
    active_post_appointment: 'Y',
    interest_bearing: 'N',
    receipts_swept_48hrs: 'Y',
    balance_at_appointment: 0,
    current_balance: 420000,
    notes: 'SIP 11 BREACH: Major estate balance (£420k-£500k) held in non-interest bearing account over estimated 18-month liquidation period.'
  }
];

export const SAMPLE_BBL: BBLRecord = {
  lender: 'Barclays Bank UK PLC',
  facility_amount: 50000,
  amount: 50000,
  drawdown_date: '2020-05-20',
  declared_turnover: 220000,
  declared_use: 'Working capital & business continuity',
  actual_use_from_bank_data: 'Immediate transfer to director personal account (£40k)',
  repayment_status: 'Defaulted at appointment; £48,200 outstanding balance',
  notes: 'Declared vs actual use mismatch: Funds transferred out to director within 72 hours of receipt.'
};

export const SAMPLE_LATE_PAYMENT_DEBTORS: LatePaymentDebtorResult[] = [
  {
    debtor_name: 'AeroTech Systems PLC',
    invoice_ref: 'INV-2022-0891',
    invoice_amount: 850000,
    due_date: '2022-09-30',
    paid_date: '2023-04-15',
    days_overdue: 197,
    statutory_interest: 48600,
    statutory_compensation: 100,
    total_claim: 48700
  },
  {
    debtor_name: 'Midlands Automotive Components Ltd',
    invoice_ref: 'INV-2022-1044',
    invoice_amount: 1420000,
    due_date: '2022-11-15',
    paid_date: '2023-05-30',
    days_overdue: 196,
    statutory_interest: 81200,
    statutory_compensation: 100,
    total_claim: 81300
  },
  {
    debtor_name: 'Vanguard Industrial Turbine Corp',
    invoice_ref: 'INV-2022-1209',
    invoice_amount: 1850000,
    due_date: '2022-12-31',
    days_overdue: 166,
    statutory_interest: 92800,
    statutory_compensation: 100,
    total_claim: 92900
  },
  {
    debtor_name: 'Precision Hydraulics UK Ltd',
    invoice_ref: 'INV-2023-0112',
    invoice_amount: 920000,
    due_date: '2023-02-15',
    days_overdue: 120,
    statutory_interest: 47300,
    statutory_compensation: 100,
    total_claim: 47400
  }
];
