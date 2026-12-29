import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
  SAMPLE_CASE_METADATA,
  SAMPLE_FILED_ACCOUNTS,
  SAMPLE_STATEMENT_OF_AFFAIRS,
  SAMPLE_TRIAL_BALANCE,
  SAMPLE_DEFICIENCY_BRIDGE,
  SAMPLE_FIXED_ASSETS,
  SAMPLE_MONTHLY_FINANCIALS,
  SAMPLE_BANK_TRANSACTIONS,
  SAMPLE_PAYROLL,
  SAMPLE_SHAREHOLDERS,
  SAMPLE_DIRECTORS,
  SAMPLE_BBL,
  SAMPLE_BANK_ACCOUNTS,
  SAMPLE_LATE_PAYMENT_DEBTORS
} from '$lib/parsers/sample-data';
import { runFullInvestigation } from '$lib/analysis/findings-aggregator';

export const GET: RequestHandler = async () => {
  const rawData = {
    metadata: SAMPLE_CASE_METADATA,
    filedAccounts: SAMPLE_FILED_ACCOUNTS,
    statementOfAffairs: SAMPLE_STATEMENT_OF_AFFAIRS,
    trialBalance: SAMPLE_TRIAL_BALANCE || [],
    deficiencyBridge: SAMPLE_DEFICIENCY_BRIDGE,
    fixedAssets: SAMPLE_FIXED_ASSETS,
    monthlyFinancials: SAMPLE_MONTHLY_FINANCIALS,
    bankTransactions: SAMPLE_BANK_TRANSACTIONS,
    payroll: SAMPLE_PAYROLL,
    shareholderRegister: SAMPLE_SHAREHOLDERS,
    directorRegister: SAMPLE_DIRECTORS,
    bbl: SAMPLE_BBL,
    bankAccounts: SAMPLE_BANK_ACCOUNTS
  };

  const investigation = runFullInvestigation(rawData);

  return json({
    rawData,
    investigation,
    latePaymentDebtors: SAMPLE_LATE_PAYMENT_DEBTORS
  });
};
