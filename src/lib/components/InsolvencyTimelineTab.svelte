<script lang="ts">
  import type { MonthlyFinancialLine } from '$lib/types';
  import { identifyInsolvencyWindow } from '$lib/analysis/insolvency-timeline';

  export let monthlyFinancials: MonthlyFinancialLine[] = [];

  $: result = identifyInsolvencyWindow(monthlyFinancials);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Financial History Timeline &amp; Insolvency Window Identification</h3>
      <p class="pane-subtitle">
        12-month pre-appointment trajectory analysis identifying the point where balance sheet insolvency (net liabilities) first emerged, establishing the trading-on duration under Insolvency Act 1986 s.214 (Wrongful Trading) and director conduct reporting.
      </p>
    </div>
    {#if result.insolvencyMonthName}
      <div class="alert-pill">
        Insolvency Emerged: <strong>{result.insolvencyMonthName}</strong> • Trading-on: <strong>{result.tradingOnMonths} months</strong>
      </div>
    {/if}
  </div>

  <div class="narrative-box">
    <p>{result.summaryNarrative}</p>
  </div>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Month</th>
          <th class="num">Turnover (£)</th>
          <th class="num">Net P&amp;L (£)</th>
          <th class="num">Net Assets / (Liabilities) (£)</th>
          <th class="num">Cash Balance (£)</th>
          <th>Solvency Status</th>
        </tr>
      </thead>
      <tbody>
        {#each monthlyFinancials as m, i}
          {@const isInsolvent = m.net_assets_liabilities < 0}
          <tr class:insolvent-row={isInsolvent} class:first-insolvent={m.month === result.insolvencyMonthName}>
            <td class="bold mono">{m.month}</td>
            <td class="num mono">£{m.turnover.toLocaleString()}</td>
            <td class="num mono" class:neg={m.net_pl < 0}>
              {m.net_pl < 0 ? '-' : ''}£{Math.abs(m.net_pl).toLocaleString()}
            </td>
            <td class="num mono" class:neg={m.net_assets_liabilities < 0}>
              {m.net_assets_liabilities < 0 ? '-' : ''}£{Math.abs(m.net_assets_liabilities).toLocaleString()}
            </td>
            <td class="num mono">£{m.cash_balance.toLocaleString()}</td>
            <td>
              {#if m.month === result.insolvencyMonthName}
                <span class="badge badge-critical">FIRST INSOLVENCY POINT</span>
              {:else if isInsolvent}
                <span class="badge badge-insolvent">Insolvent (Trading On)</span>
              {:else}
                <span class="badge badge-solvent">Solvent</span>
              {/if}
            </td>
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
    margin-bottom: 16px;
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

  .alert-pill {
    background: #fff8e1;
    border: 1px solid #f57f17;
    color: #b75304;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
  }

  .narrative-box {
    background: #fbfaf7;
    border-left: 4px solid #f57f17;
    padding: 12px 16px;
    margin-bottom: 20px;
    font-size: 13.5px;
    color: #3b4b5e;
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

  .insolvent-row {
    background: #fffcfb;
  }

  .first-insolvent {
    background: #fff3e0 !important;
    font-weight: 600;
  }

  .bold {
    font-weight: 600;
    color: #12233b;
  }

  .num {
    text-align: right;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .neg {
    color: #c62828;
    font-weight: 600;
  }

  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .badge-critical {
    background: #c62828;
    color: #ffffff;
    box-shadow: 0 0 6px rgba(198, 40, 40, 0.4);
  }

  .badge-insolvent {
    background: #ffebee;
    color: #c62828;
  }

  .badge-solvent {
    background: #e8f5e9;
    color: #2e7d32;
  }
</style>
