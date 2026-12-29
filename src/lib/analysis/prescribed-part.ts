/**
 * Insolvency Act 1986 Section 176A — Prescribed Part & Distribution Waterfall Engine
 */
export interface PrescribedPartCalculation {
  netFloatingChargeRealisations: number;
  prescribedPart50Pct: number;
  prescribedPart20Pct: number;
  prescribedPartTotal: number;
  statutoryCap: number;
  amountAvailableToUnsecuredCreditors: number;
  amountToFloatingChargeHolder: number;
}

export function calculatePrescribedPart(
  netFloatingChargeRealisations: number,
  chargeDatePostApril2020 = true
): PrescribedPartCalculation {
  const statutoryCap = chargeDatePostApril2020 ? 800000 : 600000;
  if (netFloatingChargeRealisations <= 0) {
    return {
      netFloatingChargeRealisations: 0,
      prescribedPart50Pct: 0,
      prescribedPart20Pct: 0,
      prescribedPartTotal: 0,
      statutoryCap,
      amountAvailableToUnsecuredCreditors: 0,
      amountToFloatingChargeHolder: 0
    };
  }

  const tier1Amount = Math.min(netFloatingChargeRealisations, 10000);
  const prescribedPart50Pct = tier1Amount * 0.5;

  const excess = Math.max(0, netFloatingChargeRealisations - 10000);
  const prescribedPart20Pct = excess * 0.2;

  const uncappedTotal = prescribedPart50Pct + prescribedPart20Pct;
  const prescribedPartTotal = Math.min(uncappedTotal, statutoryCap);

  const amountToFloatingChargeHolder = netFloatingChargeRealisations - prescribedPartTotal;

  return {
    netFloatingChargeRealisations,
    prescribedPart50Pct,
    prescribedPart20Pct,
    prescribedPartTotal,
    statutoryCap,
    amountAvailableToUnsecuredCreditors: prescribedPartTotal,
    amountToFloatingChargeHolder
  };
}
