import type { BankAccountRecord, CashControlResult } from '../types';

export interface CashControlAuditOutput {
  controls: CashControlResult[];
  totalBreachesCount: number;
  unsweptTradingBalance: number;
  estimatedLostInterest: number;
  hasSip11Breach: boolean;
  summaryNarrative: string;
}

/**
 * Screen bank accounts against Statement of Insolvency Practice 11 (SIP 11)
 * requirements for client money handling, estate account segregation, interest, and 48-hr sweeps.
 */
export function screenCashControls(
  bankAccounts: BankAccountRecord[],
  assumedHoldingMonths = 18,
  assumedBaseRate = 0.035 // 3.5% interest rate on estate funds
): CashControlAuditOutput {
  const controls: CashControlResult[] = [];
  let totalBreachesCount = 0;
  let unsweptTradingBalance = 0;
  let estimatedLostInterest = 0;

  for (const account of bankAccounts) {
    const breaches: string[] = [];
    const activePostAppt = account.active_post_appointment === 'Y';
    const interestBearing = account.interest_bearing === 'Y';
    const swept48Hrs = account.receipts_swept_48hrs === 'Y';

    const balAtAppt = account.balance_at_appointment || account.current_balance || 0;

    // Breach 1: Non-estate / trading account remains active post-appointment
    if (activePostAppt && account.account_type.toLowerCase().includes('trading')) {
      breaches.push('SIP 11 Breach: Local company trading account remained active post-appointment');
      unsweptTradingBalance += balAtAppt;
    }

    // Breach 2: Receipts not swept within 48 hours
    if (!swept48Hrs) {
      breaches.push('SIP 11 Breach: Receipts not swept to designated estate account within 48-hour requirement');
    }

    // Breach 3: Estate funds held in non-interest-bearing account
    let lostInterest = 0;
    if (!interestBearing) {
      const balanceToCalculate = account.current_balance || balAtAppt;
      if (balanceToCalculate > 50000) {
        lostInterest = Math.round(
          balanceToCalculate * assumedBaseRate * (assumedHoldingMonths / 12)
        );
        estimatedLostInterest += lostInterest;
        breaches.push(
          `SIP 11 Breach / Missed Estate Value: £${balanceToCalculate.toLocaleString()} held in non-interest bearing account (~£${lostInterest.toLocaleString()} lost over ${assumedHoldingMonths} months)`
        );
      } else {
        breaches.push('Estate funds held in non-interest-bearing account contrary to SIP 11 best practice');
      }
    }

    if (breaches.length > 0) {
      totalBreachesCount += breaches.length;
    }

    controls.push({
      account_name: account.account_name,
      account_type: account.account_type,
      active_post_appt: account.active_post_appointment,
      balance_at_appt: balAtAppt,
      interest_bearing: account.interest_bearing,
      swept_48hrs: account.receipts_swept_48hrs,
      lost_interest_est: lostInterest,
      flag: breaches.length > 0 ? `FLAG - ${breaches.length} SIP 11 Breach(es)` : 'OK - Compliant',
      breach_details: breaches
    });
  }

  const hasSip11Breach = totalBreachesCount > 0;
  let summaryNarrative = 'All accounts comply with SIP 11 client money and segregation standards.';
  if (hasSip11Breach) {
    summaryNarrative = `Identified ${totalBreachesCount} compliance breaches under SIP 11, including £${unsweptTradingBalance.toLocaleString()} unswept in active trading accounts and approximately £${estimatedLostInterest.toLocaleString()} in avoidable lost interest on estate balances.`;
  }

  return {
    controls,
    totalBreachesCount,
    unsweptTradingBalance,
    estimatedLostInterest,
    hasSip11Breach,
    summaryNarrative
  };
}
