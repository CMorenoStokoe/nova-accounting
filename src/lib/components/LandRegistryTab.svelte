<script lang="ts">
  import { MOCK_LAND_REGISTRY_DATA } from '$lib/integrations/land-registry/mock-data';
  import type { LandRegistryCrossCheckResult } from '$lib/integrations/land-registry/types';

  export let data: LandRegistryCrossCheckResult = MOCK_LAND_REGISTRY_DATA;
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">HM Land Registry Property Deeds &amp; Legal Charges Cross-Check</h3>
      <p class="pane-subtitle">
        Independent title register search cross-referencing fixed asset register properties against HM Land Registry ownership, tenure, proprietary transfers, and registered mortgages. Detects concealed director-owned property enhanced with company funds (Insolvency Act 1986 s.238).
      </p>
    </div>
    <div class="summary-pill">
      Est. Net Property Equity: <strong>£{data.unencumberedEquityEst.toLocaleString()}</strong>
    </div>
  </div>

  <!-- Priority Land Registry Findings -->
  <div class="findings-grid">
    {#each data.findings as f}
      <div class="finding-card" class:card-red={f.severity === 'red'} class:card-green={f.severity === 'green'}>
        <div class="finding-top">
          <span class="finding-badge" class:badge-red={f.severity === 'red'} class:badge-green={f.severity === 'green'}>
            {f.severity === 'red' ? '🔴 S.238 TUV DISCOVERY' : '🟢 VERIFIED TITLE EQUITY'}
          </span>
        </div>
        <h4 class="finding-title">{f.title}</h4>
        <p class="finding-detail">{f.detail}</p>
        <div class="action-box">
          <span class="action-label">RECOMMENDED OFFICE HOLDER ACTION:</span>
          <p class="action-text">{f.recoveryAction}</p>
        </div>
      </div>
    {/each}
  </div>

  <!-- Title Registers Table -->
  <div class="table-section">
    <h4 class="card-heading">Examined Title Deeds &amp; Proprietary Ownership</h4>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Title Number</th>
            <th>Tenure</th>
            <th>Property Description</th>
            <th>Registered Proprietor</th>
            <th class="num">Original Price Paid</th>
            <th>Asset Register Match</th>
            <th>Registered Legal Charges</th>
            <th>Verification Status</th>
          </tr>
        </thead>
        <tbody>
          {#each data.titles as t}
            <tr class:mismatch-row={!t.matches_fixed_asset_register}>
              <td class="mono bold title-num">{t.title_number}</td>
              <td><span class="tenure-pill">{t.tenure}</span></td>
              <td class="desc-cell bold">{t.property_description}</td>
              <td class="proprietor-cell" class:director-name={!t.matches_fixed_asset_register}>
                {t.registered_proprietor}
              </td>
              <td class="num mono">
                {t.price_paid_amount ? `£${t.price_paid_amount.toLocaleString()}` : 'N/A'}
              </td>
              <td>
                {#if t.matches_fixed_asset_register}
                  <span class="badge badge-green">MATCHES ASSET REGISTER</span>
                {:else}
                  <span class="badge badge-red">OWNED BY DIRECTORS</span>
                {/if}
              </td>
              <td>
                <div class="charges-stack">
                  {#each t.registered_charges as c}
                    <div class="charge-item">
                      <span class="charge-owner">{c.charge_owner}</span>
                      <span class="charge-type">{c.charge_type}</span>
                    </div>
                  {:else}
                    <span class="none-text">No registered mortgages</span>
                  {/each}
                </div>
              </td>
              <td>
                {#if t.status_flag === 'Verified Owner'}
                  <span class="flag-badge flag-green">Verified</span>
                {:else}
                  <span class="flag-badge flag-red">Actionable Discrepancy</span>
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
    gap: 28px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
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

  .findings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
    gap: 20px;
  }

  .finding-card {
    border-radius: 8px;
    padding: 20px;
    border: 1px solid #d9d3c4;
    display: flex;
    flex-direction: column;
  }

  .card-green {
    border-left: 4px solid #2e7d32;
    background: #fdfefd;
  }

  .card-red {
    border-left: 4px solid #c62828;
    background: #fffafa;
  }

  .finding-top {
    margin-bottom: 8px;
  }

  .finding-badge {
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

  .finding-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 16.5px;
    color: #12233b;
    margin-bottom: 8px;
  }

  .finding-detail {
    font-size: 13px;
    color: #4b5a6c;
    line-height: 1.5;
    margin-bottom: 14px;
  }

  .action-box {
    margin-top: auto;
    background: rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(0, 0, 0, 0.06);
    padding: 10px 12px;
    border-radius: 6px;
  }

  .action-label {
    font-size: 10px;
    font-weight: 700;
    color: #8a3b14;
    letter-spacing: 0.06em;
    font-family: 'JetBrains Mono', monospace;
  }

  .action-text {
    font-size: 12.5px;
    color: #12233b;
    margin-top: 2px;
  }

  .card-heading {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 16.5px;
    color: #12233b;
    margin-bottom: 14px;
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
    padding: 10px 12px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .data-table td {
    padding: 10px 12px;
    border-bottom: 1px solid #e8e3d5;
    color: #2b394a;
  }

  .mismatch-row {
    background: #fffcfb;
  }

  .title-num {
    color: #12233b;
  }

  .tenure-pill {
    background: #eef2f7;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
  }

  .proprietor-cell.director-name {
    color: #c62828;
    font-weight: 700;
  }

  .charges-stack {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .charge-item {
    font-size: 11.5px;
    display: flex;
    flex-direction: column;
  }

  .charge-owner {
    font-weight: 600;
    color: #12233b;
  }

  .charge-type {
    color: #6b7b8f;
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

  .flag-badge {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  .flag-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .flag-red {
    background: #ffebee;
    color: #c62828;
  }
</style>
