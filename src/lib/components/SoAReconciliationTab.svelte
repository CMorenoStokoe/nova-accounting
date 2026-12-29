<script lang="ts">
  import type { FiledAccountLine, StatementOfAffairsLine, DeficiencyBridgeLine } from '$lib/types';
  import { identifySoAVariances } from '$lib/analysis/soa-reconciliation';

  export let filedAccounts: FiledAccountLine[] = [];
  export let statementOfAffairs: StatementOfAffairsLine[] = [];
  export let deficiencyBridge: DeficiencyBridgeLine[] = [];

  $: result = identifySoAVariances(filedAccounts, statementOfAffairs);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Statement of Affairs Reconciliation &amp; Deficiency Account Bridge</h3>
      <p class="pane-subtitle">
        Line-by-line comparison between filed Companies House balance sheet and director SoA. Variances &gt;15% require formal documentation to withstand creditor scrutiny (SIP 2 / IA 1986 s.100).
      </p>
    </div>
    <div class="summary-pill">
      Unexplained Deficiency Gap: <strong>£{result.unexplainedDeficiencyGap.toLocaleString()}</strong>
    </div>
  </div>

  <!-- SoA Variances Table -->
  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Balance Sheet Line Item</th>
          <th>Category</th>
          <th class="num">Last Filed Amount (£)</th>
          <th class="num">SoA Amount (£)</th>
          <th class="num">Variance (£)</th>
          <th class="num">Variance (%)</th>
          <th>Investigation Flag</th>
        </tr>
      </thead>
      <tbody>
        {#each result.variances as v}
          <tr class:flagged={v.flag.includes('FLAG')}>
            <td class="bold">{v.line_item}</td>
            <td class="cat">{v.category || '-'}</td>
            <td class="num mono">£{v.filed_amount.toLocaleString()}</td>
            <td class="num mono">£{v.soa_amount.toLocaleString()}</td>
            <td class="num mono">
              {v.variance_amount < 0 ? '-' : ''}£{Math.abs(v.variance_amount).toLocaleString()}
            </td>
            <td class="num mono">{(v.variance_pct * 100).toFixed(1)}%</td>
            <td>
              {#if v.flag.includes('FLAG')}
                <span class="flag-badge flag-red">{v.flag}</span>
              {:else}
                <span class="flag-badge flag-green">OK</span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <!-- Deficiency Bridge Section -->
  {#if deficiencyBridge.length > 0}
    <div class="bridge-section">
      <h4 class="bridge-title">Deficiency Account Bridge Components</h4>
      <div class="bridge-grid">
        {#each deficiencyBridge as b}
          <div class="bridge-item" class:bridge-gap={b.component.includes('Unexplained')}>
            <div class="bridge-top">
              <span class="bridge-name">{b.component}</span>
              <span class="bridge-amount mono">
                {b.amount < 0 ? '-' : ''}£{Math.abs(b.amount).toLocaleString()}
              </span>
            </div>
            {#if b.explanation}
              <p class="bridge-desc">{b.explanation}</p>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  {/if}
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
    margin-bottom: 28px;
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
    background: #fffafa;
  }

  .data-table tr:hover {
    background: #f7f5f0;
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

  .flag-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .flag-red {
    background: #ffebee;
    color: #c62828;
  }

  .flag-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .bridge-section {
    background: #faf8f5;
    border: 1px solid #e5dfd3;
    border-radius: 6px;
    padding: 20px;
  }

  .bridge-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 16px;
    color: #12233b;
    margin-bottom: 14px;
  }

  .bridge-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 12px;
  }

  .bridge-item {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 6px;
    padding: 12px;
  }

  .bridge-gap {
    border-left: 4px solid #c62828;
    background: #fff8f8;
  }

  .bridge-top {
    display: flex;
    justify-content: space-between;
    font-weight: 600;
    font-size: 13px;
    color: #12233b;
    margin-bottom: 4px;
  }

  .bridge-desc {
    font-size: 12px;
    color: #5b6b7f;
  }
</style>
