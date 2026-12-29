import type { FixedAssetRecord, AssetGapResult } from '../types';

/**
 * Screen fixed asset register for NBV vs Market Value valuation gaps.
 * Flags assets where discrepancy exceeds threshold (default 20% / 0.20).
 */
export function identifyAssetGaps(
  fixedAssets: FixedAssetRecord[],
  threshold = 0.2
): AssetGapResult[] {
  const gaps: AssetGapResult[] = [];

  for (const asset of fixedAssets) {
    const nbv = asset.net_book_value || 0;
    const market = asset.market_value || 0;

    if (nbv > 0) {
      const gapAmount = market - nbv;
      const gapPct = Math.abs(gapAmount) / nbv;

      const isExceeded = gapPct > threshold;
      let recoveryAction = 'Standard liquidation realization';
      if (isExceeded) {
        if (market < nbv) {
          recoveryAction = 'Obtain independent desktop/surveyor valuation; test write-down legitimacy';
        } else {
          recoveryAction = 'Recovery opportunity: Asset market value exceeds balance sheet carrying cost';
        }
      }

      gaps.push({
        asset: asset.description,
        category: asset.category,
        nbv,
        market_value: market,
        gap_amount: gapAmount,
        gap_pct: gapPct,
        flag: isExceeded ? `FLAG - revalue (${(gapPct * 100).toFixed(1)}% gap)` : 'OK',
        recovery_action: recoveryAction
      });
    }
  }

  return gaps;
}
