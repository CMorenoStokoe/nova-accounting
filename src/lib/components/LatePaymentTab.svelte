<script lang="ts">
  import type { LatePaymentDebtorResult } from '$lib/types';
  import { calculateLatePaymentInterest } from '$lib/analysis/late-payment-interest';

  export let debtors: LatePaymentDebtorResult[] = [];

  let useDynamicBoeRates: boolean = true;
  let boeBaseRatePercent: number = 4.5; // 4.5%

  $: boeRateDecimal = boeBaseRatePercent / 100;
  $: statutoryRateTotal = 8.0 + boeBaseRatePercent;
  $: summary = calculateLatePaymentInterest(debtors, boeRateDecimal, useDynamicBoeRates);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Late Payment of Commercial Debts (Interest) Act 1998 — Asset Recovery Engine</h3>
      <p class="pane-subtitle">
        Proactive investigation under SIP 2 to quantify and recover statutory interest and compensation owed by commercial customers who breached payment terms. Statutory entitlement is 8.0% + Bank of England Base Rate plus fixed statutory recovery costs (£40–£100 per invoice).
      </p>
    </div>
    <div class="summary-pill">
      Total Estate Recovery: <strong>£{summary.grand_total_claim.toLocaleString()}</strong>
    </div>
  </div>

  <!-- Interactive Controls Card -->
  <div class="controls-card">
    <div class="controls-left">
      <div class="toggle-group">
        <button
          class="mode-btn"
          class:active={useDynamicBoeRates}
          on:click={() => (useDynamicBoeRates = true)}
        >
          Dynamic BoE Historical Rates (s.5)
        </button>
        <button
          class="mode-btn"
          class:active={!useDynamicBoeRates}
          on:click={() => (useDynamicBoeRates = false)}
        >
          Custom Flat Base Rate
        </button>
      </div>

      {#if !useDynamicBoeRates}
        <div class="rate-input-group">
          <label for="boe-rate" class="rate-label">Custom BoE Rate (%):</label>
          <input
            id="boe-rate"
            type="number"
            step="0.25"
            min="0"
            max="15"
            bind:value={boeBaseRatePercent}
            class="rate-input"
          />
          <span class="rate-note">
            + 8.0% Margin = <strong>{statutoryRateTotal.toFixed(2)}% p.a.</strong>
          </span>
        </div>
      {:else}
        <div class="dynamic-note">
          Applied statutory 6-month reference rates under Section 5 (e.g. 1.25% in H2 2022, 3.50% in H1 2023, 5.00% in H2 2023, 5.25% in 2024).
        </div>
      {/if}
    </div>

    <div class="kpi-pills">
      <div class="kpi-pill">
        <span class="kpi-label">Statutory Interest:</span>
        <span class="kpi-val mono">£{summary.total_statutory_interest.toLocaleString()}</span>
      </div>
      <div class="kpi-pill">
        <span class="kpi-label">Fixed Compensation:</span>
        <span class="kpi-val mono">£{summary.total_statutory_compensation.toLocaleString()}</span>
      </div>
      <div class="kpi-pill kpi-highlight">
        <span class="kpi-label">Grand Total Recovery Claim:</span>
        <span class="kpi-val mono">£{summary.grand_total_claim.toLocaleString()}</span>
      </div>
    </div>
  </div>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Trade Debtor Customer</th>
          <th>Invoice Ref</th>
          <th class="num">Invoice Value (£)</th>
          <th>Due Date</th>
          <th>Date Paid</th>
          <th class="num">Days Overdue</th>
          <th class="num">Statutory Interest (£)</th>
          <th class="num">Fixed Comp (£)</th>
          <th class="num bold">Total Estate Claim (£)</th>
        </tr>
      </thead>
      <tbody>
        {#each summary.top_debtors as d}
          <tr>
            <td class="bold">{d.debtor_name}</td>
            <td class="mono invoice-cell">{d.invoice_ref || 'INV-SETTLE'}</td>
            <td class="num mono">£{d.invoice_amount.toLocaleString()}</td>
            <td class="mono date-cell">{d.due_date}</td>
            <td class="mono date-cell">{d.paid_date || 'Unpaid / Appt'}</td>
            <td class="num mono overdue-cell">{d.days_overdue} days</td>
            <td class="num mono">£{d.statutory_interest.toLocaleString()}</td>
            <td class="num mono">£{d.statutory_compensation}</td>
            <td class="num mono bold claim-cell">£{d.total_claim.toLocaleString()}</td>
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
    font-size: 14px;
  }

  .controls-card {
    background: #faf8f5;
    border: 1px solid #e2ddd3;
    border-radius: 8px;
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  .controls-left {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toggle-group {
    display: flex;
    gap: 6px;
    background: #e8e3d5;
    padding: 3px;
    border-radius: 6px;
  }

  .mode-btn {
    border: none;
    background: transparent;
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
    color: #5b6b7f;
    cursor: pointer;
    transition: all 0.15s;
  }

  .mode-btn.active {
    background: #12233b;
    color: #ffffff;
  }

  .dynamic-note {
    font-size: 12px;
    color: #5b6b7f;
    font-style: italic;
    max-width: 460px;
  }

  .rate-input-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .rate-label {
    font-size: 13px;
    font-weight: 600;
    color: #12233b;
  }

  .rate-input {
    width: 80px;
    padding: 6px 10px;
    border: 1px solid #c9a75b;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 14px;
    background: #ffffff;
  }

  .rate-note {
    font-size: 13px;
    color: #5b6b7f;
  }

  .kpi-pills {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .kpi-pill {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    padding: 6px 12px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }

  .kpi-highlight {
    border-color: #2e7d32;
    background: #f1f8e9;
  }

  .kpi-label {
    color: #5b6b7f;
  }

  .kpi-val {
    font-weight: 700;
    color: #12233b;
  }

  .kpi-highlight .kpi-val {
    color: #2e7d32;
    font-size: 15px;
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

  .bold {
    font-weight: 600;
  }

  .num {
    text-align: right;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .invoice-cell,
  .date-cell {
    font-size: 12px;
    color: #5b6b7f;
  }

  .overdue-cell {
    color: #e65100;
    font-weight: 600;
  }

  .claim-cell {
    color: #2e7d32;
    font-size: 14px;
  }
</style>
