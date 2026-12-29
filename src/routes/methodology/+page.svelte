<script lang="ts">
  import { PROCEDURAL_METHODOLOGIES } from '$lib/regulatory/methodology-data';
  import { COMMON_SANCTIONS_RISK_MAP } from '$lib/regulatory/sanctions-map';
</script>

<svelte:head>
  <title>Regulatory Methodology &amp; Common Sanctions Framework | Nova Accounting</title>
</svelte:head>

<div class="page-container">
  <header class="header">
    <div class="header-inner">
      <a href="/" class="back-link">← Return to Dashboard</a>
      <h1 class="page-title">Regulatory Framework &amp; Investigation Methodology</h1>
      <p class="page-sub">
        Comprehensive mapping of the 7 investigation procedural areas against statutory obligations (SIP 2, SIP 7, SIP 11, IA 1986) and the Insolvency Service Common Sanctions Guidance disciplinary tariff.
      </p>
    </div>
  </header>

  <main class="content-inner">
    <!-- Section 1: Methodology for 7 Procedural Areas -->
    <section class="section">
      <h2 class="sec-title">7 Core Investigation Methodologies</h2>
      <div class="methodology-grid">
        {#each PROCEDURAL_METHODOLOGIES as m}
          <div class="methodology-card">
            <div class="card-top">
              <span class="statutory-tag">{m.statutoryBasis}</span>
              <h3 class="methodology-name">{m.name}</h3>
            </div>

            <div class="block">
              <span class="block-label">DATA REQUIRED:</span>
              <ul class="data-list">
                {#each m.dataRequired as d}
                  <li>{d}</li>
                {/each}
              </ul>
            </div>

            <div class="block">
              <span class="block-label">CALCULATION &amp; TESTING:</span>
              <p class="block-text">{m.calculationTesting}</p>
            </div>

            <div class="block">
              <span class="block-label">KEY METRICS:</span>
              <div class="metrics-tags">
                {#each m.keyMetrics as k}
                  <span class="metric-tag">{k}</span>
                {/each}
              </div>
            </div>

            <div class="risk-box">
              <span class="risk-label">RISK &amp; RECOVERY INDICATOR:</span>
              <p class="risk-text">{m.riskAndRecovery}</p>
            </div>
          </div>
        {/each}
      </div>
    </section>

    <!-- Section 2: Common Sanctions Guidance Disciplinary Risk Map -->
    <section class="section">
      <h2 class="sec-title">Common Sanctions Guidance (2016) — Disciplinary Exposure Map</h2>
      <p class="sec-desc">
        How automated testing and evidence logging directly mitigates regulatory sanctions and professional conduct fines for the Office Holder.
      </p>

      <div class="table-wrap">
        <table class="sanctions-table">
          <thead>
            <tr>
              <th>Breach Category</th>
              <th>Statutory / SIP Source</th>
              <th>Tier A Sanction (Starting Fine)</th>
              <th>Tier B Sanction</th>
              <th>Tier C Sanction</th>
              <th>Automated System Mitigation</th>
            </tr>
          </thead>
          <tbody>
            {#each COMMON_SANCTIONS_RISK_MAP as s}
              <tr>
                <td class="bold">{s.breachCategory}</td>
                <td class="source-cell">{s.regulatorySource}</td>
                <td class="tier-cell tier-a">{s.tierAFine}</td>
                <td class="tier-cell">{s.tierBFine}</td>
                <td class="tier-cell">{s.tierCFine}</td>
                <td class="mitigation-cell">{s.vendorMitigation}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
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
    display: flex;
    flex-direction: column;
    gap: 48px;
  }

  .sec-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 22px;
    color: #12233b;
    margin-bottom: 16px;
  }

  .sec-desc {
    font-size: 14px;
    color: #5b6b7f;
    margin-bottom: 20px;
  }

  .methodology-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 24px;
  }

  .methodology-card {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 6px rgba(18, 35, 59, 0.04);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .card-top {
    display: flex;
    flex-direction: column;
    gap: 6px;
    border-bottom: 1px solid #e8e3d5;
    padding-bottom: 12px;
  }

  .statutory-tag {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10.5px;
    font-weight: 700;
    color: #8a6d1f;
    background: #fdf5e2;
    padding: 2px 8px;
    border-radius: 4px;
    align-self: flex-start;
  }

  .methodology-name {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 18px;
    color: #12233b;
  }

  .block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .block-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 700;
    color: #8a96a6;
    letter-spacing: 0.06em;
  }

  .block-text {
    font-size: 13px;
    color: #3b4b5e;
    line-height: 1.45;
  }

  .data-list {
    margin-left: 18px;
    font-size: 12.5px;
    color: #3b4b5e;
  }

  .metrics-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .metric-tag {
    background: #eef2f7;
    color: #1e3352;
    font-size: 11.5px;
    padding: 3px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .risk-box {
    margin-top: auto;
    background: #fff8f8;
    border-left: 3px solid #c62828;
    padding: 10px 12px;
    border-radius: 4px;
  }

  .risk-label {
    font-size: 9.5px;
    font-weight: 700;
    color: #c62828;
    letter-spacing: 0.06em;
    font-family: 'JetBrains Mono', monospace;
  }

  .risk-text {
    font-size: 12.5px;
    color: #5c1d1d;
    margin-top: 2px;
    line-height: 1.4;
  }

  .table-wrap {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    overflow-x: auto;
  }

  .sanctions-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .sanctions-table th {
    background: #f4f1ea;
    color: #12233b;
    text-align: left;
    padding: 12px 14px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .sanctions-table td {
    padding: 12px 14px;
    border-bottom: 1px solid #e8e3d5;
    vertical-align: top;
  }

  .bold {
    font-weight: 600;
    color: #12233b;
  }

  .source-cell {
    font-size: 12px;
    color: #5b6b7f;
  }

  .tier-cell {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    white-space: nowrap;
  }

  .tier-a {
    color: #c62828;
    font-weight: 700;
  }

  .mitigation-cell {
    font-size: 12.5px;
    color: #2e7d32;
    font-weight: 500;
  }
</style>
