<script lang="ts">
  import type { PayrollRecord, BankTransactionRecord, BankAccountRecord } from '$lib/types';
  import { screenPensionGaps } from '$lib/analysis/pension-gaps';
  import { screenCashControls } from '$lib/analysis/cash-controls';

  export let payroll: PayrollRecord[] = [];
  export let bankTransactions: BankTransactionRecord[] = [];
  export let bankAccounts: BankAccountRecord[] = [];

  $: pensionAudit = screenPensionGaps(payroll, bankTransactions);
  $: cashAudit = screenCashControls(bankAccounts);
</script>

<div class="tab-pane">
  <!-- Section 1: Pension Deductions -->
  <div class="section-block">
    <div class="section-header">
      <div>
        <h3 class="pane-title">Pensions Audit — Employee Deductions vs. Standing Orders</h3>
        <p class="pane-subtitle">
          Line-by-line verification of payroll pension deductions against bank transmissions to NEST, Now Pensions, etc. Deductions taken from employee pay without remittance constitute criminal breach of trust requiring referral to The Pensions Regulator (Pensions Act 2004 s.88).
        </p>
      </div>
      {#if pensionAudit.requiresTprReferral}
        <div class="alert-pill alert-red">
          MANDATORY TPR REFERRAL: <strong>£{pensionAudit.totalGapAmount.toLocaleString()}</strong> unremitted
        </div>
      {/if}
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Payroll Month</th>
            <th class="num">Deduction (£)</th>
            <th>Traced to Bank</th>
            <th>Provider / Remittance Match</th>
            <th>Compliance Status</th>
            <th>Action Required</th>
          </tr>
        </thead>
        <tbody>
          {#each pensionAudit.gaps as g}
            <tr class:gap-row={g.traced === 'N'}>
              <td class="bold mono">{g.month}</td>
              <td class="num mono">£{g.deduction.toLocaleString()}</td>
              <td>
                {#if g.traced === 'Y'}
                  <span class="badge badge-green">TRACED</span>
                {:else}
                  <span class="badge badge-red">UNREMITTED</span>
                {/if}
              </td>
              <td class="desc-cell">
                {#if g.traced === 'Y'}
                  {g.provider_matched} ({g.matched_date})
                {:else}
                  <span class="missing-text">No corresponding standing order detected</span>
                {/if}
              </td>
              <td>
                {#if g.traced === 'N'}
                  <span class="flag-badge flag-red">{g.flag}</span>
                {:else}
                  <span class="flag-badge flag-green">Compliant</span>
                {/if}
              </td>
              <td class="action-cell">{g.action_required}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Section 2: Cash & Client Money Controls (SIP 11) -->
  <div class="section-block">
    <div class="section-header">
      <div>
        <h3 class="pane-title">Estate Cash &amp; Client Money Controls (SIP 11)</h3>
        <p class="pane-subtitle">
          Audit of estate bank account controls under Statement of Insolvency Practice 11 (Handling of Funds in an Insolvency). Tests account segregation, interest-bearing terms, and 48-hour sweep rule compliance.
        </p>
      </div>
      {#if cashAudit.hasSip11Breach}
        <div class="alert-pill alert-red">
          SIP 11 BREACHES: <strong>{cashAudit.totalBreachesCount}</strong> identified
        </div>
      {/if}
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Account Name</th>
            <th>Account Type</th>
            <th>Active Post-Appt?</th>
            <th>Interest Bearing?</th>
            <th>48hr Sweep Adhered?</th>
            <th class="num">Est. Lost Interest (£)</th>
            <th>Compliance Flag</th>
          </tr>
        </thead>
        <tbody>
          {#each cashAudit.controls as c}
            <tr class:breach-row={c.flag.includes('FLAG')}>
              <td class="bold">{c.account_name}</td>
              <td>{c.account_type}</td>
              <td>
                <span class="badge" class:badge-red={c.active_post_appt === 'Y' && c.account_type.includes('Trading')} class:badge-green={c.active_post_appt === 'Y' && !c.account_type.includes('Trading')}>
                  {c.active_post_appt}
                </span>
              </td>
              <td>
                <span class="badge" class:badge-green={c.interest_bearing === 'Y'} class:badge-red={c.interest_bearing === 'N'}>
                  {c.interest_bearing}
                </span>
              </td>
              <td>
                <span class="badge" class:badge-green={c.swept_48hrs === 'Y'} class:badge-red={c.swept_48hrs === 'N'}>
                  {c.swept_48hrs}
                </span>
              </td>
              <td class="num mono">
                {c.lost_interest_est ? `~£${c.lost_interest_est.toLocaleString()}` : '£0'}
              </td>
              <td>
                {#if c.flag.includes('FLAG')}
                  <span class="flag-badge flag-red">{c.flag}</span>
                {:else}
                  <span class="flag-badge flag-green">Compliant</span>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<style>
  .tab-pane {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 24px;
    display: flex;
    flex-direction: column;
    gap: 32px;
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
    font-size: 19px;
    color: #12233b;
    margin-bottom: 4px;
  }

  .pane-subtitle {
    font-size: 13px;
    color: #5b6b7f;
    max-width: 900px;
  }

  .alert-pill {
    padding: 6px 14px;
    border-radius: 6px;
    font-size: 12.5px;
  }

  .alert-red {
    background: #ffebee;
    border: 1px solid #ef9a9a;
    color: #c62828;
  }

  .table-container {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .data-table th {
    background: #f4f1ea;
    color: #12233b;
    text-align: left;
    padding: 8px 10px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .data-table td {
    padding: 8px 10px;
    border-bottom: 1px solid #e8e3d5;
    color: #2b394a;
  }

  .gap-row,
  .breach-row {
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
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .badge-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .badge-red {
    background: #ffebee;
    color: #c62828;
  }

  .missing-text {
    color: #c62828;
    font-style: italic;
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

  .action-cell {
    font-size: 12px;
    color: #8a3b14;
    font-weight: 500;
  }
</style>
