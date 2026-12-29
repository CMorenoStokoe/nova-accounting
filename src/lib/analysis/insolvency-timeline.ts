import type { MonthlyFinancialLine } from '../types';

export interface InsolvencyTimelineOutput {
  insolvencyMonthIndex: number; // 1-indexed, 0 if not found
  insolvencyMonthName: string;
  tradingOnMonths: number;
  netDeficitAtAppointment: number;
  monthlyTrajectory: MonthlyFinancialLine[];
  cumulativeLosses: number;
  summaryNarrative: string;
}

/**
 * Scan 12-month pre-appointment trajectory to determine the exact month
 * where balance sheet insolvency (net liabilities) first emerged.
 */
export function identifyInsolvencyWindow(
  monthlyFinancials: MonthlyFinancialLine[],
  appointmentDate?: string
): InsolvencyTimelineOutput {
  let insolvencyMonthIndex = 0;
  let insolvencyMonthName = '';
  let tradingOnMonths = 0;
  let cumulativeLosses = 0;

  for (let i = 0; i < monthlyFinancials.length; i++) {
    const month = monthlyFinancials[i];
    cumulativeLosses += month.net_pl < 0 ? Math.abs(month.net_pl) : 0;

    if (month.net_assets_liabilities < 0 && insolvencyMonthIndex === 0) {
      insolvencyMonthIndex = i + 1;
      insolvencyMonthName = month.month;
      tradingOnMonths = monthlyFinancials.length - i;
    }
  }

  const lastMonth = monthlyFinancials[monthlyFinancials.length - 1];
  const netDeficitAtAppointment = lastMonth ? Math.abs(Math.min(0, lastMonth.net_assets_liabilities)) : 0;

  let summaryNarrative = 'Company maintained balance sheet solvency throughout pre-appointment 12 months.';
  if (insolvencyMonthIndex > 0) {
    summaryNarrative = `Balance sheet insolvency first emerged in ${insolvencyMonthName} (Month ${insolvencyMonthIndex}). The directors traded on for approximately ${tradingOnMonths} months whilst balance-sheet insolvent, incurring an estimated £${netDeficitAtAppointment.toLocaleString()} net liability deficit.`;
  }

  return {
    insolvencyMonthIndex,
    insolvencyMonthName,
    tradingOnMonths,
    netDeficitAtAppointment,
    monthlyTrajectory: monthlyFinancials,
    cumulativeLosses,
    summaryNarrative
  };
}
