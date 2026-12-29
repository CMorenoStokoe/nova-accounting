/**
 * Bank of England Historical Base Rate Calendar & Statutory Late Payment Reference Rates
 *
 * Under Section 5 of the Late Payment of Commercial Debts (Interest) Act 1998:
 * The reference rate to be used for statutory interest:
 * - For debts falling due between 1 January and 30 June: The BoE rate on 31 December of the preceding year.
 * - For debts falling due between 1 July and 31 December: The BoE rate on 30 June of that year.
 *
 * Statutory Interest = Reference Rate + 8.0%
 */

export interface BoERatePeriod {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  referenceDate: string;
  baseRate: number;  // e.g. 0.045 for 4.5%
  statutoryRate: number; // baseRate + 0.08
}

export const STATUTORY_BOE_PERIODS: BoERatePeriod[] = [
  {
    startDate: '2021-01-01',
    endDate: '2021-06-30',
    referenceDate: '2020-12-31',
    baseRate: 0.001, // 0.10%
    statutoryRate: 0.081
  },
  {
    startDate: '2021-07-01',
    endDate: '2021-12-31',
    referenceDate: '2021-06-30',
    baseRate: 0.001, // 0.10%
    statutoryRate: 0.081
  },
  {
    startDate: '2022-01-01',
    endDate: '2022-06-30',
    referenceDate: '2021-12-31',
    baseRate: 0.0025, // 0.25%
    statutoryRate: 0.0825
  },
  {
    startDate: '2022-07-01',
    endDate: '2022-12-31',
    referenceDate: '2022-06-30',
    baseRate: 0.0125, // 1.25%
    statutoryRate: 0.0925
  },
  {
    startDate: '2023-01-01',
    endDate: '2023-06-30',
    referenceDate: '2022-12-31',
    baseRate: 0.035, // 3.50%
    statutoryRate: 0.115
  },
  {
    startDate: '2023-07-01',
    endDate: '2023-12-31',
    referenceDate: '2023-06-30',
    baseRate: 0.050, // 5.00%
    statutoryRate: 0.130
  },
  {
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    referenceDate: '2023-12-31',
    baseRate: 0.0525, // 5.25%
    statutoryRate: 0.1325
  },
  {
    startDate: '2024-07-01',
    endDate: '2024-12-31',
    referenceDate: '2024-06-30',
    baseRate: 0.0525, // 5.25%
    statutoryRate: 0.1325
  },
  {
    startDate: '2025-01-01',
    endDate: '2025-06-30',
    referenceDate: '2024-12-31',
    baseRate: 0.0475, // 4.75%
    statutoryRate: 0.1275
  },
  {
    startDate: '2025-07-01',
    endDate: '2025-12-31',
    referenceDate: '2025-06-30',
    baseRate: 0.045, // 4.50%
    statutoryRate: 0.125
  },
  {
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    referenceDate: '2025-12-31',
    baseRate: 0.0425, // 4.25%
    statutoryRate: 0.1225
  }
];

/**
 * Get statutory reference rate for a given invoice due date.
 */
export function getStatutoryRateForDate(dueDateStr: string): {
  baseRate: number;
  statutoryRate: number;
  referenceDate: string;
} {
  if (!dueDateStr) {
    return { baseRate: 0.045, statutoryRate: 0.125, referenceDate: 'Default (4.5%)' };
  }

  const match = STATUTORY_BOE_PERIODS.find(
    (p) => dueDateStr >= p.startDate && dueDateStr <= p.endDate
  );

  if (match) {
    return {
      baseRate: match.baseRate,
      statutoryRate: match.statutoryRate,
      referenceDate: match.referenceDate
    };
  }

  // Fallback to latest
  const latest = STATUTORY_BOE_PERIODS[STATUTORY_BOE_PERIODS.length - 1];
  return {
    baseRate: latest.baseRate,
    statutoryRate: latest.statutoryRate,
    referenceDate: latest.referenceDate
  };
}
