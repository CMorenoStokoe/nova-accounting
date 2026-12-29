<script lang="ts">
  import type { BBLRecord, BankTransactionRecord } from '$lib/types';
  import { screenBBL } from '$lib/analysis/bbl-review';

  export let bbl: BBLRecord | undefined = undefined;
  export let bankTransactions: BankTransactionRecord[] = [];

  $: result = screenBBL(bbl, bankTransactions);
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">COVID Bounce Back Loan (BBL) Compliance &amp; Use-of-Funds Review</h3>
      <p class="pane-subtitle">
        Tracing BBL drawdown funds against actual post-drawdown bank statement transfers. Inconsistent usage (personal drawings, shareholder dividends, or transfers to connected entities) triggers mandatory director conduct reporting under Company Directors Disqualification Act 1986 s.6 and Dear IP guidance.
      </p>
    </div>
    {#if result && result.consistent === 'N'}
      <div class="alert-pill alert-red">
        HIGH RISK: <strong>BBL Misuse Detected (£{result.amount.toLocaleString()})</strong>
      </div>
    {/if}
  </div>

  {#if result}
    <div class="bbl-card" class:bbl-misused={result.consistent === 'N'}>
      <div class="bbl-grid">
        <div class="bbl-col">
          <span class="label">Lending Institution:</span>
          <span class="val bold">{result.lender}</span>
        </div>

        <div class="bbl-col">
          <span class="label">Drawdown Date:</span>
          <span class="val mono">{result.drawdown_date}</span>
        </div>

        <div class="bbl-col">
          <span class="label">Facility / Loan Amount:</span>
          <span class="val mono bold">£{result.amount.toLocaleString()}</span>
        </div>

        <div class="bbl-col">
          <span class="label">Repayment Status at Appt:</span>
          <span class="val">{result.repayment_status}</span>
        </div>
      </div>

      <div class="use-comparison">
        <div class="use-box declared-box">
          <span class="use-label">DECLARED USE PER APPLICATION:</span>
          <span class="use-text">{result.declared_use}</span>
        </div>

        <div class="use-arrow">➔</div>

        <div class="use-box actual-box" class:diverted={result.consistent === 'N'}>
          <span class="use-label">ACTUAL USE TRACED IN BANK STATEMENTS:</span>
          <span class="use-text">{result.actual_use}</span>
        </div>
      </div>

      <div class="conduct-box" class:conduct-risk={result.consistent === 'N'}>
        <div class="conduct-title">DIRECTOR CONDUCT &amp; STATUTORY REPORTING:</div>
        <p class="conduct-text">{result.director_conduct_risk}</p>
      </div>
    </div>
  {:else}
    <div class="empty-box">
      No Bounce Back Loan (BBL) facility recorded for this case.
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

  .alert-pill {
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
  }

  .alert-red {
    background: #ffebee;
    border: 1px solid #ef9a9a;
    color: #c62828;
  }

  .bbl-card {
    background: #faf8f5;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
  }

  .bbl-misused {
    border-left: 5px solid #c62828;
    background: #fffcfc;
  }

  .bbl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
    padding-bottom: 20px;
    border-bottom: 1px dashed #e2ddd3;
  }

  .bbl-col {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .label {
    font-size: 11px;
    font-weight: 600;
    color: #6b7b8f;
    letter-spacing: 0.05em;
  }

  .val {
    font-size: 14.5px;
    color: #12233b;
  }

  .bold {
    font-weight: 600;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .use-comparison {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }

  .use-box {
    flex: 1;
    min-width: 280px;
    padding: 16px;
    border-radius: 6px;
    border: 1px solid #d9d3c4;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .use-label {
    font-size: 10px;
    font-weight: 700;
    color: #7b8b9e;
    letter-spacing: 0.08em;
    font-family: 'JetBrains Mono', monospace;
  }

  .use-text {
    font-size: 14px;
    color: #12233b;
    font-weight: 500;
  }

  .use-arrow {
    font-size: 20px;
    color: #8a96a6;
  }

  .actual-box.diverted {
    border-color: #ef9a9a;
    background: #ffebee;
  }

  .actual-box.diverted .use-text {
    color: #c62828;
    font-weight: 700;
  }

  .conduct-box {
    padding: 14px;
    border-radius: 6px;
    background: #f0f4f8;
    border: 1px solid #d0dce8;
  }

  .conduct-box.conduct-risk {
    background: #fff3e0;
    border-color: #ffe0b2;
  }

  .conduct-title {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    margin-bottom: 4px;
    color: #8a3b14;
    font-family: 'JetBrains Mono', monospace;
  }

  .conduct-text {
    font-size: 13.5px;
    color: #2b394a;
  }

  .empty-box {
    padding: 40px;
    text-align: center;
    color: #8a96a6;
    font-style: italic;
  }
</style>
