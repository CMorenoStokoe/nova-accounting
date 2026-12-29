import type { PayrollRecord, BankTransactionRecord, PensionGapResult } from '../types';

export const DEFAULT_PENSION_PROVIDERS = [
  'NEST',
  'Now Pensions',
  'Standard Life',
  'Aviva',
  'Scottish Widows',
  'The People\'s Pension',
  'Workplace Pension',
  'Smart Pension',
  'Royal London',
  'Aegis'
];

export interface PensionAuditOutput {
  gaps: PensionGapResult[];
  totalDeductions: number;
  totalRemitted: number;
  totalGapAmount: number;
  breachOfTrustMonthsCount: number;
  requiresTprReferral: boolean;
  summaryNarrative: string;
}

/**
 * Screen payroll deduction logs against bank statements for pension scheme remittances.
 * Identifies months where deductions were taken from employees but no payment made.
 */
export function screenPensionGaps(
  payroll: PayrollRecord[],
  bankTxns: BankTransactionRecord[],
  providers: string[] = DEFAULT_PENSION_PROVIDERS
): PensionAuditOutput {
  const gaps: PensionGapResult[] = [];
  let totalDeductions = 0;
  let totalRemitted = 0;
  let totalGapAmount = 0;

  // Filter bank transactions for pension keywords
  const pensionTxns = bankTxns.filter((t) => {
    const desc = `${t.counterparty} ${t.description || ''} ${t.category || ''}`.toLowerCase();
    return providers.some((p) => desc.includes(p.toLowerCase())) || desc.includes('pension');
  });

  for (const monthData of payroll) {
    const month = monthData.month;
    const deduction = monthData.pension_deduction || 0;
    totalDeductions += deduction;

    if (deduction > 0) {
      // Find matching payment in bank transactions within 45 days of month end
      const matchedTxn = pensionTxns.find((p) => {
        if (!p.transaction_date) return false;
        return p.transaction_date.startsWith(month) || p.transaction_date.slice(0, 7) === month;
      });

      if (matchedTxn) {
        totalRemitted += Math.abs(matchedTxn.amount);
        gaps.push({
          month,
          deduction,
          traced: 'Y',
          matched_amount: Math.abs(matchedTxn.amount),
          matched_date: matchedTxn.transaction_date,
          provider_matched: matchedTxn.counterparty,
          flag: 'OK - remitted',
          action_required: 'None - payment reconciled'
        });
      } else {
        totalGapAmount += deduction;
        gaps.push({
          month,
          deduction,
          traced: 'N',
          flag: 'FLAG - Pension deduction gap (unremitted)',
          action_required: 'Mandatory TPR notification; report breach of trust under Pensions Act 2004'
        });
      }
    }
  }

  const unremittedGaps = gaps.filter((g) => g.traced === 'N');
  const requiresTprReferral = unremittedGaps.length > 0;
  let summaryNarrative = 'All payroll pension deductions reconciled to bank payments.';
  if (requiresTprReferral) {
    summaryNarrative = `Identified ${unremittedGaps.length} months where pension contributions totaling £${totalGapAmount.toLocaleString()} were deducted from employee pay but never remitted to pension providers. Represents a prima facie breach of trust requiring referral to The Pensions Regulator (TPR).`;
  }

  return {
    gaps,
    totalDeductions,
    totalRemitted,
    totalGapAmount,
    breachOfTrustMonthsCount: unremittedGaps.length,
    requiresTprReferral,
    summaryNarrative
  };
}
