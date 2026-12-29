import type { FiledAccountLine, StatementOfAffairsLine, SoAVarianceResult } from '../types';

export interface SoAReconciliationOutput {
  variances: SoAVarianceResult[];
  unexplainedDeficiencyGap: number;
  totalFiledNetAssets: number;
  totalSoaNetAssets: number;
}

/**
 * Compare balance sheet lines between last filed accounts and Statement of Affairs.
 * Flags variances exceeding threshold (default 15% / 0.15).
 */
export function identifySoAVariances(
  filedAccounts: FiledAccountLine[],
  soa: StatementOfAffairsLine[],
  threshold = 0.15
): SoAReconciliationOutput {
  const variances: SoAVarianceResult[] = [];

  // Group by latest year if multiple years present
  const latestYear = filedAccounts.reduce((max, r) => (r.year > max ? r.year : max), '');
  const targetFiled = latestYear
    ? filedAccounts.filter((r) => r.year === latestYear)
    : filedAccounts;

  for (const lineItem of targetFiled) {
    const filedVal = lineItem.amount || 0;
    const matchingSoa = soa.find(
      (s) =>
        s.line_item.trim().toLowerCase() === lineItem.line_item.trim().toLowerCase() ||
        s.line_item.trim().toLowerCase().includes(lineItem.line_item.trim().toLowerCase()) ||
        lineItem.line_item.trim().toLowerCase().includes(s.line_item.trim().toLowerCase())
    );

    const soaVal = matchingSoa ? matchingSoa.amount : filedVal;
    const diff = Math.abs(soaVal - filedVal);
    const variancePct = filedVal !== 0 ? diff / Math.abs(filedVal) : soaVal !== 0 ? 1 : 0;

    const isExceeded = variancePct > threshold;
    const flag = isExceeded
      ? `FLAG - explain (${(variancePct * 100).toFixed(1)}% variance)`
      : 'OK - within threshold';

    variances.push({
      line_item: lineItem.line_item,
      category: lineItem.line_item_category,
      filed_amount: filedVal,
      soa_amount: soaVal,
      variance_amount: soaVal - filedVal,
      variance_pct: variancePct,
      flag: isExceeded ? flag : ''
    });
  }

  // Also include items present in SoA but absent in filed accounts
  for (const s of soa) {
    const alreadyMapped = variances.some(
      (v) => v.line_item.trim().toLowerCase() === s.line_item.trim().toLowerCase()
    );
    if (!alreadyMapped) {
      variances.push({
        line_item: s.line_item,
        category: s.line_item_category,
        filed_amount: 0,
        soa_amount: s.amount,
        variance_amount: s.amount,
        variance_pct: 1.0,
        flag: 'FLAG - new line in SoA'
      });
    }
  }

  const totalFiledNetAssets = targetFiled.reduce((sum, r) => sum + r.amount, 0);
  const totalSoaNetAssets = soa.reduce((sum, r) => sum + r.amount, 0);
  const unexplainedDeficiencyGap = Math.abs(totalSoaNetAssets - totalFiledNetAssets);

  return {
    variances,
    unexplainedDeficiencyGap,
    totalFiledNetAssets,
    totalSoaNetAssets
  };
}
