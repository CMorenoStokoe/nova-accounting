import { cleanNumber, cleanDate, parseCsvText } from './csv-parser';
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
  RawCaseFiles
} from '../types';

export type { RawCaseFiles };

export class CaseDataLoader {

  /**
   * Load case data from in-memory string contents (works in both Node and Browser!)
   */
  public static loadFromRawTexts(texts: {
    metadataJson?: string;
    filedAccountsCsv?: string;
    statementOfAffairsCsv?: string;
    trialBalanceCsv?: string;
    deficiencyBridgeCsv?: string;
    fixedAssetsCsv?: string;
    monthlyFinancialsCsv?: string;
    bankTransactionsCsv?: string;
    payrollCsv?: string;
    shareholderRegisterCsv?: string;
    directorRegisterCsv?: string;
    bblCsv?: string;
    bankAccountsCsv?: string;
  }): RawCaseFiles {
    let metadata: CaseMetadata | undefined;
    if (texts.metadataJson) {
      try {
        metadata = JSON.parse(texts.metadataJson);
      } catch {
        // ignore
      }
    }

    // Filed accounts
    const rawFiled = parseCsvText<Record<string, string>>(texts.filedAccountsCsv || '');
    const filedAccounts: FiledAccountLine[] = rawFiled.map((row) => ({
      year: cleanDate(row.year),
      line_item: row.line_item || '',
      line_item_category: row.line_item_category || '',
      amount: cleanNumber(row.amount)
    }));

    // Statement of affairs
    const rawSoa = parseCsvText<Record<string, string>>(texts.statementOfAffairsCsv || '');
    const statementOfAffairs: StatementOfAffairsLine[] = rawSoa.map((row) => ({
      line_item: row.line_item || '',
      line_item_category: row.line_item_category || '',
      amount: cleanNumber(row.amount),
      valuation_method: row.valuation_method || '',
      notes: row.notes || ''
    }));

    // Trial balance
    const rawTb = parseCsvText<Record<string, string>>(texts.trialBalanceCsv || '');
    const trialBalance: TrialBalanceLine[] = rawTb.map((row) => ({
      nominal_code: row.nominal_code || '',
      account_name: row.account_name || '',
      category: row.category || '',
      debit: cleanNumber(row.debit),
      credit: cleanNumber(row.credit),
      net: cleanNumber(row.net || cleanNumber(row.debit) - cleanNumber(row.credit))
    }));

    // Deficiency bridge
    const rawBridge = parseCsvText<Record<string, string>>(texts.deficiencyBridgeCsv || '');
    const deficiencyBridge: DeficiencyBridgeLine[] = rawBridge.map((row) => ({
      component: row.component || '',
      amount: cleanNumber(row.amount),
      explanation: row.explanation || ''
    }));

    // Fixed assets
    const rawFa = parseCsvText<Record<string, string>>(texts.fixedAssetsCsv || '');
    const fixedAssets: FixedAssetRecord[] = rawFa.map((row) => ({
      asset_tag: row.asset_tag || '',
      description: row.description || '',
      category: row.category || '',
      acquisition_date: cleanDate(row.acquisition_date),
      cost: cleanNumber(row.cost),
      accumulated_depreciation: cleanNumber(row.accumulated_depreciation),
      net_book_value: cleanNumber(row.net_book_value),
      market_value: cleanNumber(row.market_value),
      valuer_basis: row.valuer_basis || '',
      location: row.location || '',
      notes: row.notes || ''
    }));

    // Monthly financials
    const rawMonthly = parseCsvText<Record<string, string>>(texts.monthlyFinancialsCsv || '');
    const monthlyFinancials: MonthlyFinancialLine[] = rawMonthly.map((row) => ({
      month: row.month || '',
      turnover: cleanNumber(row.turnover),
      cost_of_sales: cleanNumber(row.cost_of_sales),
      gross_profit: cleanNumber(row.gross_profit),
      overhead_costs: cleanNumber(row.overhead_costs),
      net_pl: cleanNumber(row.net_pl),
      net_assets_liabilities: cleanNumber(row.net_assets_liabilities),
      cash_balance: cleanNumber(row.cash_balance),
      creditor_stretch_days: cleanNumber(row.creditor_stretch_days)
    }));

    // Bank transactions
    const rawBank = parseCsvText<Record<string, string>>(texts.bankTransactionsCsv || '');
    const bankTransactions: BankTransactionRecord[] = rawBank.map((row) => ({
      transaction_date: cleanDate(row.transaction_date),
      account_number: row.account_number || '',
      counterparty: row.counterparty || '',
      description: row.description || '',
      category: row.category || '',
      amount: cleanNumber(row.amount),
      direction: (row.direction as any) || (cleanNumber(row.amount) < 0 ? 'out' : 'in'),
      consideration_received: cleanNumber(row.consideration_received),
      running_balance: cleanNumber(row.running_balance),
      connected_party: row.connected_party || '',
      notes: row.notes || ''
    }));

    // Payroll
    const rawPayroll = parseCsvText<Record<string, string>>(texts.payrollCsv || '');
    const payroll: PayrollRecord[] = rawPayroll.map((row) => ({
      month: row.month || '',
      employee_count: cleanNumber(row.employee_count),
      gross_pay: cleanNumber(row.gross_pay),
      pension_deduction: cleanNumber(row.pension_deduction),
      employer_pension: cleanNumber(row.employer_pension),
      paye_nic_deduction: cleanNumber(row.paye_nic_deduction),
      net_pay: cleanNumber(row.net_pay),
      payment_date: cleanDate(row.payment_date)
    }));

    // Shareholders
    const rawSh = parseCsvText<Record<string, string>>(texts.shareholderRegisterCsv || '');
    const shareholderRegister: ShareholderRecord[] = rawSh.map((row) => ({
      name: row.name || '',
      share_class: row.share_class || '',
      number_of_shares: cleanNumber(row.number_of_shares),
      shareholding_pct: cleanNumber(row.shareholding_pct),
      voting_rights_pct: cleanNumber(row.voting_rights_pct),
      connected_director: row.connected_director || '',
      relationship: row.relationship || ''
    }));

    // Directors
    const rawDir = parseCsvText<Record<string, string>>(texts.directorRegisterCsv || '');
    const directorRegister: DirectorRecord[] = rawDir.map((row) => ({
      name: row.name || '',
      role: row.role || '',
      appointment_date: cleanDate(row.appointment_date),
      resignation_date: cleanDate(row.resignation_date),
      shares_held_pct: cleanNumber(row.shares_held_pct),
      disqualified: (row.disqualified === 'Y' ? 'Y' : 'N') as 'Y' | 'N',
      other_directorships_count: cleanNumber(row.other_directorships_count)
    }));

    // BBL
    const rawBbl = parseCsvText<Record<string, string>>(texts.bblCsv || '');
    let bbl: BBLRecord | undefined;
    if (rawBbl.length > 0) {
      const b = rawBbl[0];
      bbl = {
        lender: b.lender || '',
        facility_amount: cleanNumber(b.facility_amount || b.amount),
        amount: cleanNumber(b.amount || b.facility_amount),
        drawdown_date: cleanDate(b.drawdown_date),
        declared_turnover: cleanNumber(b.declared_turnover),
        declared_use: b.declared_use || '',
        actual_use_from_bank_data: b.actual_use_from_bank_data || b.actual_use || '',
        repayment_status: b.repayment_status || '',
        notes: b.notes || ''
      };
    }

    // Bank accounts
    const rawAccounts = parseCsvText<Record<string, string>>(texts.bankAccountsCsv || '');
    const bankAccounts: BankAccountRecord[] = rawAccounts.map((row) => ({
      account_name: row.account_name || '',
      account_number: row.account_number || '',
      sort_code: row.sort_code || '',
      bank_name: row.bank_name || '',
      account_type: row.account_type || 'Trading Account',
      active_post_appointment: (row.active_post_appointment?.toUpperCase() === 'Y' ? 'Y' : 'N') as 'Y' | 'N',
      interest_bearing: (row.interest_bearing?.toUpperCase() === 'Y' ? 'Y' : 'N') as 'Y' | 'N',
      receipts_swept_48hrs: (row.receipts_swept_48hrs?.toUpperCase() === 'Y' ? 'Y' : 'N') as 'Y' | 'N',
      balance_at_appointment: cleanNumber(row.balance_at_appointment),
      current_balance: cleanNumber(row.current_balance),
      notes: row.notes || ''
    }));

    return {
      metadata,
      filedAccounts,
      statementOfAffairs,
      trialBalance,
      deficiencyBridge,
      fixedAssets,
      monthlyFinancials,
      bankTransactions,
      payroll,
      shareholderRegister,
      directorRegister,
      bbl,
      bankAccounts
    };
  }
}
