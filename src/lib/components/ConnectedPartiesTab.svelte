<script lang="ts">
  import type { ShareholderRecord, DirectorRecord, BankTransactionRecord } from '$lib/types';
  import { mapConnectedParties } from '$lib/analysis/connected-parties';

  export let shareholderRegister: ShareholderRecord[] = [];
  export let directorRegister: DirectorRecord[] = [];
  export let bankTransactions: BankTransactionRecord[] = [];

  $: connected = mapConnectedParties(
    shareholderRegister,
    directorRegister,
    {},
    bankTransactions
  );
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Connected Party Register (Insolvency Act 1986 Section 435)</h3>
      <p class="pane-subtitle">
        Mapping statutory directors, shareholders, associates, and connected undertakings under s.435. Connected party transactions are subject to an extended 5-year lookback window and reverse burden of proof on insolvency (s.239 / s.240).
      </p>
    </div>
  </div>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Name / Undertaking</th>
          <th>Capacity</th>
          <th class="num">Shareholding (%)</th>
          <th>s.435 Connected Status</th>
          <th>Connection Legal Basis / Detail</th>
          <th class="num">Pre-Appt Bank Txn Volume (£)</th>
          <th>Flag</th>
        </tr>
      </thead>
      <tbody>
        {#each connected as p}
          <tr class:flagged={p.s435_connected === 'Y'}>
            <td class="bold">{p.name}</td>
            <td class="cap">{p.role}</td>
            <td class="num mono">{p.shareholding_pct}%</td>
            <td>
              {#if p.s435_connected === 'Y'}
                <span class="status-yes">CONNECTED (s.435)</span>
              {:else}
                <span class="status-no">Unconnected</span>
              {/if}
            </td>
            <td class="desc-cell">{p.relationship_detail || '-'}</td>
            <td class="num mono">
              {p.total_transactions_value ? `£${p.total_transactions_value.toLocaleString()}` : '-'}
            </td>
            <td>
              {#if p.s435_connected === 'Y'}
                <span class="flag-badge flag-red">{p.flag}</span>
              {:else}
                <span class="flag-badge flag-green">OK</span>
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
    margin-bottom: 20px;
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
    background: #fffcfc;
  }

  .bold {
    font-weight: 600;
    color: #12233b;
  }

  .cap {
    text-transform: capitalize;
  }

  .num {
    text-align: right;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .status-yes {
    background: #ffebee;
    color: #c62828;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 700;
    font-size: 11px;
    font-family: 'JetBrains Mono', monospace;
  }

  .status-no {
    color: #5b6b7f;
    font-size: 12px;
  }

  .flag-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .flag-red {
    background: #ffebee;
    color: #c62828;
  }

  .flag-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .desc-cell {
    font-size: 12.5px;
    color: #4b5a6c;
  }
</style>
