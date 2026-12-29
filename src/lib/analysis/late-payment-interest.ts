import type { LatePaymentDebtorResult, LatePaymentSummaryResult } from '../types';
import { getStatutoryRateForDate } from '../integrations/boe-rates/historical-rates';

/**
 * Calculate statutory interest and compensation under the Late Payment of Commercial Debts (Interest) Act 1998.
 * Statutory interest = 8% + Bank of England Base Rate.
 * Statutory compensation = £40 (debts < £1,000), £70 (£1,000–£9,999), £100 (>= £10,000).
 *
 * Supports both custom flat BoE base rate or dynamic historical BoE rate lookup per Section 5 reference periods.
 */
export function calculateLatePaymentInterest(
  debtors: LatePaymentDebtorResult[],
  boeBaseRate = 0.045, // default 4.5%
  useDynamicBoeRates = false
): LatePaymentSummaryResult {
  let totalInterest = 0;
  let totalCompensation = 0;

  const processedDebtors = debtors.map((debtor) => {
    let days = debtor.days_overdue;
    if (days <= 0 && debtor.due_date && debtor.paid_date) {
      const due = new Date(debtor.due_date).getTime();
      const paid = new Date(debtor.paid_date).getTime();
      days = Math.max(0, Math.round((paid - due) / (1000 * 60 * 60 * 24)));
    }

    // Determine applicable annual statutory rate
    let effectiveStatutoryRate = 0.08 + boeBaseRate;
    if (useDynamicBoeRates && debtor.due_date) {
      const dynamic = getStatutoryRateForDate(debtor.due_date);
      effectiveStatutoryRate = dynamic.statutoryRate;
    }

    // Daily interest rate: Principal * Rate * (Days / 365)
    const interest = Math.round(debtor.invoice_amount * effectiveStatutoryRate * (days / 365));

    // Statutory compensation banding per Section 5A
    let comp = 100;
    if (debtor.invoice_amount < 1000) comp = 40;
    else if (debtor.invoice_amount < 10000) comp = 70;

    totalInterest += interest;
    totalCompensation += comp;

    return {
      ...debtor,
      days_overdue: days,
      statutory_interest: interest,
      statutory_compensation: comp,
      total_claim: interest + comp
    };
  });

  const grandTotal = totalInterest + totalCompensation;

  const rateDescription = useDynamicBoeRates
    ? 'Dynamic statutory BoE 6-month reference rates (Section 5)'
    : `${((0.08 + boeBaseRate) * 100).toFixed(1)}% p.a. (8% statutory + ${(boeBaseRate * 100).toFixed(1)}% BoE base rate)`;

  return {
    total_statutory_interest: totalInterest,
    total_statutory_compensation: totalCompensation,
    grand_total_claim: grandTotal,
    debtor_count: processedDebtors.length,
    top_debtors: processedDebtors.sort((a, b) => b.total_claim - a.total_claim),
    compliance_note: `Statutory interest quantified under Late Payment of Commercial Debts (Interest) Act 1998 using ${rateDescription}. Represents an asset recovery opportunity for the estate.`
  };
}
