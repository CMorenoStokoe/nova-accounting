export interface FixedAssetRecord {
  asset_tag?: string;
  description: string;
  category: string;
  acquisition_date?: string;
  cost?: number;
  accumulated_depreciation?: number;
  net_book_value: number;
  market_value: number;
  valuer_basis?: string;
  location?: string;
  encumbrance?: string;
  notes?: string;
}

export interface AssetGapResult {
  asset: string;
  category?: string;
  nbv: number;
  market_value: number;
  gap_amount: number;
  gap_pct: number;
  flag: string;
  recovery_action: string;
}
