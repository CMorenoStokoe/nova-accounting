<script lang="ts">
  import type { FixedAssetRecord } from '$lib/types';
  import { identifyAssetGaps } from '$lib/analysis/asset-valuation';

  export let fixedAssets: FixedAssetRecord[] = [];

  $: gaps = identifyAssetGaps(fixedAssets);
  $: flaggedCount = gaps.filter((g) => g.flag.includes('FLAG')).length;
  $: totalGap = gaps.reduce((sum, g) => sum + Math.abs(g.gap_amount), 0);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Fixed Asset Valuation &amp; Realisation Gap Analysis</h3>
      <p class="pane-subtitle">
        Systematic testing of Net Book Value (NBV) against estimated liquidation market value. Assets with &gt;20% write-down variance require independent surveyor testing to protect against undervalued asset sales or illicit transfers (Insolvency Act 1986 s.234 / s.238).
      </p>
    </div>
    <div class="summary-pill">
      Flagged Assets: <strong>{flaggedCount}</strong> • Total Variance: <strong>£{totalGap.toLocaleString()}</strong>
    </div>
  </div>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Asset Description</th>
          <th>Category</th>
          <th class="num">Net Book Value (£)</th>
          <th class="num">Market Value (£)</th>
          <th class="num">Discrepancy (£)</th>
          <th class="num">Gap (%)</th>
          <th>Status Flag</th>
          <th>Recommended IP Action</th>
        </tr>
      </thead>
      <tbody>
        {#each gaps as g}
          <tr class:flagged={g.flag.includes('FLAG')}>
            <td class="bold">{g.asset}</td>
            <td class="cat">{g.category || 'Asset'}</td>
            <td class="num mono">£{g.nbv.toLocaleString()}</td>
            <td class="num mono">£{g.market_value.toLocaleString()}</td>
            <td class="num mono" class:neg={g.gap_amount < 0}>
              {g.gap_amount < 0 ? '-' : ''}£{Math.abs(g.gap_amount).toLocaleString()}
            </td>
            <td class="num mono">{(g.gap_pct * 100).toFixed(1)}%</td>
            <td>
              {#if g.flag.includes('FLAG')}
                <span class="flag-badge flag-amber">{g.flag}</span>
              {:else}
                <span class="flag-badge flag-green">OK</span>
              {/if}
            </td>
            <td class="action-cell">{g.recovery_action}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  .tab-pane {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 24px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  .pane-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 20px;
    color: #12233b;
    margin-bottom: 4px;
  }

  .pane-subtitle {
    font-size: 13.5px;
    color: #5b6b7f;
    max-width: 900px;
  }

  .summary-pill {
    background: #fff8e1;
    border: 1px solid #ffe082;
    color: #8a6d1f;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
  }

  .table-container {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .data-table th {
    background: #f4f1ea;
    color: #12233b;
    text-align: left;
    padding: 10px 12px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .data-table td {
    padding: 10px 12px;
    border-bottom: 1px solid #e8e3d5;
    color: #2b394a;
  }

  .data-table tr.flagged {
    background: #fffdf7;
  }

  .bold {
    font-weight: 600;
    color: #12233b;
  }

  .cat {
    font-size: 12px;
    color: #6b7b8f;
  }

  .num {
    text-align: right;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .neg {
    color: #c62828;
  }

  .flag-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .flag-amber {
    background: #fff8e1;
    color: #e65100;
  }

  .flag-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .action-cell {
    font-size: 12.5px;
    color: #4b5a6c;
  }
</style>
