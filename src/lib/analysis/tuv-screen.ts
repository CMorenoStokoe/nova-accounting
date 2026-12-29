import type { BankTransactionRecord, TUVFlagResult } from '../types';

/**
 * Screen transactions for Section 238 (Company TUV) and Section 339 (Bankruptcy TUV) indicators.
 * Flags transactions where consideration ratio < 0.70 (70%) and classifies by statutory lookback window.
 */
export function screenTUVTransactions(
  bankTxns: BankTransactionRecord[],
  appointmentDate: string,
  connectedNames: string[],
  ratioThreshold = 0.7
): TUVFlagResult[] {
  const tuvFlags: TUVFlagResult[] = [];
  if (!appointmentDate) return tuvFlags;

  const apptTime = new Date(appointmentDate).getTime();
  if (isNaN(apptTime)) return tuvFlags;

  for (const txn of bankTxns) {
    if (!txn.transaction_date) continue;
    const txnTime = new Date(txn.transaction_date).getTime();
    if (isNaN(txnTime)) continue;

    const diffDays = Math.round((apptTime - txnTime) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) continue; // Post-appointment transactions handled by cash control

    let window = 'Outside 5yr';
    if (diffDays <= 730) {
      window = 'Within 2yr (Primary Window)';
    } else if (diffDays <= 1825) {
      window = '2–5yr (Connected / Insolvency Test)';
    }

    const counterparty = txn.counterparty || '';
    const isConnected = connectedNames.some(
      (name) =>
        name.trim() &&
        (counterparty.toLowerCase().includes(name.trim().toLowerCase()) ||
          name.trim().toLowerCase().includes(counterparty.toLowerCase()))
    )
      ? 'Y'
      : 'N';

    const valueGiven = Math.abs(txn.amount || 0);
    const consideration = txn.consideration_received || 0;

    if (valueGiven > 0) {
      const ratio = consideration / valueGiven;
      const shortfall = Math.max(0, valueGiven - consideration);

      if (ratio < ratioThreshold) {
        let flag = 'FLAG - s.238 TUV';
        let legalBasis = 'Insolvency Act 1986 s.238 (Transaction at an Undervalue)';

        if (isConnected === 'Y') {
          flag = 'HIGH RISK - Connected Party TUV (s.238 / s.239)';
          legalBasis += '; s.435 connected presumption of insolvency applies';
        }

        tuvFlags.push({
          txn_date: txn.transaction_date,
          counterparty,
          connected: isConnected,
          days_pre_appt: diffDays,
          window,
          value_given: valueGiven,
          consideration_received: consideration,
          shortfall,
          ratio_pct: ratio * 100,
          flag,
          legal_basis: legalBasis,
          recovery_potential: shortfall
        });
      }
    }
  }

  // Sort by highest recovery potential
  return tuvFlags.sort((a, b) => b.recovery_potential - a.recovery_potential);
}
