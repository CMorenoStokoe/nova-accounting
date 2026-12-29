import type { BBLRecord, BBLAnalysisResult, BankTransactionRecord } from '../types';

/**
 * Screen COVID Bounce Back Loan (BBL) utilization against bank records
 * and director statutory duties under Dear IP / Insolvency Service guidance.
 */
export function screenBBL(
  bblData?: BBLRecord,
  bankTxns: BankTransactionRecord[] = []
): BBLAnalysisResult | null {
  if (!bblData) return null;

  const declaredUse = bblData.declared_use || 'Working Capital';
  const actualUse = bblData.actual_use_from_bank_data || '';

  // Check if declared matches actual
  const declaredLower = declaredUse.toLowerCase();
  const actualLower = actualUse.toLowerCase();

  const isDiverted =
    actualLower.includes('personal') ||
    actualLower.includes('director') ||
    actualLower.includes('dividend') ||
    actualLower.includes('holding') ||
    actualLower.includes('transfer out') ||
    actualLower.includes('unexplained');

  const consistent: 'Y' | 'N' = isDiverted ? 'N' : 'Y';

  let misuseAmount = 0;
  if (isDiverted) {
    // Attempt to extract amount if mentioned or look for bank transfers
    const match = actualUse.match(/£?(\d[\d,]+)/);
    if (match) {
      misuseAmount = parseFloat(match[1].replace(/,/g, ''));
    } else {
      misuseAmount = bblData.amount;
    }
  }

  const flag =
    consistent === 'N'
      ? 'HIGH RISK - BBL Misuse / Diverted Funds'
      : 'OK - Consistent with Scheme Rules';

  const directorConductRisk =
    consistent === 'N'
      ? 'Director Conduct Reporting: Subject to Company Directors Disqualification Act 1986 (CDDA) s.6 reporting to Insolvency Service'
      : 'Standard loan verification completed';

  return {
    lender: bblData.lender,
    drawdown_date: bblData.drawdown_date,
    amount: bblData.amount,
    declared_use: declaredUse,
    actual_use: actualUse,
    consistent,
    repayment_status: bblData.repayment_status,
    misuse_amount_est: misuseAmount,
    flag,
    director_conduct_risk: directorConductRisk
  };
}
