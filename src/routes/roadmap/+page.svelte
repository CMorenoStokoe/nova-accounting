<script lang="ts">
  import { VENDOR_PRIORITY_ROADMAP } from '$lib/regulatory/priority-roadmap';
</script>

<svelte:head>
  <title>Vendor Analysis Priority Roadmap | Nova Accounting</title>
</svelte:head>

<div class="page-container">
  <header class="header">
    <div class="header-inner">
      <a href="/" class="back-link">← Return to Dashboard</a>
      <h1 class="page-title">Vendor Analysis Priority Roadmap</h1>
      <p class="page-sub">
        Evaluation of 21 core investigation tests ranked by Priority Score = (Ease × 0.4) + (Impact × 0.6). Identifies high-recovery and compliance "Quick Wins" across accounting ledgers, bank transactions, and public registers.
      </p>
    </div>
  </header>

  <main class="content-inner">
    <div class="table-wrap">
      <table class="roadmap-table">
        <thead>
          <tr>
            <th class="rank-col">Rank</th>
            <th>Investigation Test</th>
            <th>Data Tier</th>
            <th class="num">Ease (1-5)</th>
            <th class="num">Impact (1-5)</th>
            <th class="num">Priority Score</th>
            <th>Classification</th>
            <th>Analysis Scope &amp; Value</th>
          </tr>
        </thead>
        <tbody>
          {#each VENDOR_PRIORITY_ROADMAP as r}
            <tr class:quick-win-row={r.quickWin}>
              <td class="rank-col">
                <span class="rank-pill">#{r.rank}</span>
              </td>
              <td class="bold title-cell">{r.title}</td>
              <td class="tier-cell">{r.tier}</td>
              <td class="num mono">{r.ease}/5</td>
              <td class="num mono">{r.impact}/5</td>
              <td class="num mono bold score-cell">{r.priorityScore.toFixed(1)}</td>
              <td>
                {#if r.quickWin}
                  <span class="badge badge-win">⭐ QUICK WIN</span>
                {:else}
                  <span class="badge badge-std">Strategic</span>
                {/if}
              </td>
              <td class="desc-cell">{r.summary}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </main>
</div>

<style>
  .page-container {
    background: #f7f5f0;
    min-height: 100vh;
    color: #12233b;
  }

  .header {
    background: #12233b;
    color: #f7f5f0;
    padding: 36px 24px;
    border-bottom: 2px solid #a9822c;
  }

  .header-inner {
    max-width: 1300px;
    margin: 0 auto;
  }

  .back-link {
    color: #c9a75b;
    text-decoration: none;
    font-size: 13px;
    font-weight: 500;
    display: inline-block;
    margin-bottom: 12px;
  }

  .back-link:hover {
    text-decoration: underline;
  }

  .page-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 30px;
    margin-bottom: 8px;
  }

  .page-sub {
    font-size: 14.5px;
    color: #b9c3d4;
    max-width: 850px;
  }

  .content-inner {
    max-width: 1300px;
    margin: 0 auto;
    padding: 40px 24px;
  }

  .table-wrap {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    overflow-x: auto;
    box-shadow: 0 2px 6px rgba(18, 35, 59, 0.04);
  }

  .roadmap-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .roadmap-table th {
    background: #f4f1ea;
    color: #12233b;
    text-align: left;
    padding: 12px 14px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .roadmap-table td {
    padding: 12px 14px;
    border-bottom: 1px solid #e8e3d5;
    vertical-align: middle;
  }

  .quick-win-row {
    background: #fafdfa;
  }

  .rank-col {
    width: 60px;
    text-align: center;
  }

  .rank-pill {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    font-size: 12px;
    color: #8a6d1f;
  }

  .bold {
    font-weight: 600;
  }

  .title-cell {
    color: #12233b;
  }

  .tier-cell {
    font-size: 12px;
    color: #5b6b7f;
  }

  .num {
    text-align: right;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .score-cell {
    color: #2e7d32;
    font-size: 14px;
  }

  .badge {
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .badge-win {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .badge-std {
    background: #f0f0f0;
    color: #666666;
  }

  .desc-cell {
    font-size: 12.5px;
    color: #4b5a6c;
    line-height: 1.4;
  }
</style>
