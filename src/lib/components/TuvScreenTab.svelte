<script lang="ts">
  import type { BankTransactionRecord } from '$lib/types';
  import { screenTUVTransactions } from '$lib/analysis/tuv-screen';

  export let bankTransactions: BankTransactionRecord[] = [];
  export let appointmentDate: string = '';
  export let connectedNames: string[] = [];

  $: tuvFlags = screenTUVTransactions(bankTransactions, appointmentDate, connectedNames);
  $: totalShortfall = tuvFlags.reduce((sum, t) => sum + t.recovery_potential, 0);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Preference &amp; Transaction at an Undervalue Screen (Insolvency Act 1986 ss.238 / 339)</h3>
      <p class="pane-subtitle">
        Automated screening of pre-appointment bank disbursements for consideration ratios &lt;70%. Transactions involving connected persons trigger statutory presumptions of insolvency and an extended 5-year lookback window.
      </p>
    </div>
    <div class="summary-pill">
      Flagged Transactions: <strong>{tuvFlags.length}</strong> • Recovery Shortfall: <strong>£{totalShortfall.toLocaleString()}</strong>
    </div>
  </div>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Txn Date</th>
          <th>Counterparty</th>
          <th>Connected (s.435)</th>
          <th class="num">Days Pre-Appt</th>
          <th>Statutory Window</th>
          <th class="num">Value Given (£)</th>
          <th class="num">Consideration (£)</th>
          <th class="num">Ratio (%)</th>
          <th class="num">Potential Recovery (£)</th>
          <th>Investigation Flag</th>
        </tr>
      </thead>
      <tbody>
        {#each tuvFlags as t}
          <tr class:high-risk={t.connected === 'Y'}>
            <td class="mono">{t.txn_date}</td>
            <td class="bold">{t.counterparty}</td>
            <td>
              {#if t.connected === 'Y'}
                <span class="badge badge-red">CONNECTED</span>
              {:else}
                <span class="badge badge-gray">Third Party</span>
              {/if}
            </td>
            <td class="num mono">{t.days_pre_appt}d</td>
            <td class="window-cell">{t.window}</td>
            <td class="num mono">£{t.value_given.toLocaleString()}</td>
            <td class="num mono">£{t.consideration_received.toLocaleString()}</td>
            <td class="num mono ratio-cell">{t.ratio_pct.toFixed(1)}%</td>
            <td class="num mono bold recovery-amt">£{t.recovery_potential.toLocaleString()}</td>
            <td>
              <span class="flag-badge" class:flag-critical={t.connected === 'Y'} class:flag-warn={t.connected !== 'Y'}>
                {t.flag}
              </span>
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
    background: #e8f5e9;
    border: 1px solid #c8e6c9;
    color: #2e7d32;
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

  .high-risk {
    background: #fffafa;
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

  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .badge-red {
    background: #ffebee;
    color: #c62828;
  }

  .badge-gray {
    background: #f0f0f0;
    color: #666666;
  }

  .window-cell {
    font-size: 12px;
    color: #5b6b7f;
  }

  .ratio-cell {
    color: #d32f2f;
    font-weight: 700;
  }

  .recovery-amt {
    color: #2e7d32;
  }

  .flag-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .flag-critical {
    background: #ffebee;
    color: #c62828;
  }

  .flag-warn {
    background: #fff8e1;
    color: #e65100;
  }
</style>
