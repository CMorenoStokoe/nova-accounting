<script lang="ts">
  import { MOCK_LONDON_GAZETTE_DATA } from '$lib/integrations/london-gazette/mock-data';
  import type { LondonGazetteCrossCheckResult } from '$lib/integrations/london-gazette/types';

  export let data: LondonGazetteCrossCheckResult = MOCK_LONDON_GAZETTE_DATA;
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">The London Gazette Statutory Insolvency Notices &amp; Section 127 Void Dispositions</h3>
      <p class="pane-subtitle">
        Statutory insolvency notice surveillance matching winding-up petition presentation dates against subsequent bank account outflows. Under Insolvency Act 1986 s.127, any disposition of company property made after petition presentation is legally VOID without court validation order.
      </p>
    </div>
    {#if data.hasWindingUpPetition}
      <div class="alert-pill alert-red">
        SECTION 127 CLAWBACK: <strong>£{data.postPetitionDispositionsValue.toLocaleString()}</strong> void disbursements
      </div>
    {/if}
  </div>

  <!-- Priority Gazette Findings -->
  <div class="findings-grid">
    {#each data.findings as f}
      <div class="finding-card" class:card-red={f.severity === 'red'} class:card-amber={f.severity === 'amber'}>
        <div class="finding-top">
          <span class="finding-badge" class:badge-red={f.severity === 'red'} class:badge-amber={f.severity === 'amber'}>
            {f.severity === 'red' ? '🔴 S.127 VOID DISPOSITION' : '🟡 STATUTORY STRIKE-OFF WARNING'}
          </span>
        </div>
        <h4 class="finding-title">{f.title}</h4>
        <p class="finding-detail">{f.detail}</p>
        <div class="action-box">
          <span class="action-label">REQUIRED RECOVERY ACTION:</span>
          <p class="action-text">{f.actionRequired}</p>
        </div>
      </div>
    {/each}
  </div>

  <!-- Gazette Notices Timeline Table -->
  <div class="table-section">
    <h4 class="card-heading">Chronological Gazette Statutory Advertisements</h4>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Notice ID</th>
            <th>Publication Date</th>
            <th>Notice Type</th>
            <th>Petitioner / Court Details</th>
            <th>Statutory Legal Consequence</th>
            <th>Void Risk</th>
          </tr>
        </thead>
        <tbody>
          {#each data.notices as n}
            <tr class:petition-row={n.s127_void_warning}>
              <td class="mono bold">{n.notice_id}</td>
              <td class="mono">{n.publication_date}</td>
              <td class="bold type-cell">{n.notice_type}</td>
              <td class="desc-cell">
                {#if n.petitioner_name}
                  <div class="pet-name bold">{n.petitioner_name}</div>
                  <div class="court-sub">{n.court} ({n.court_reference})</div>
                {:else}
                  <span class="none-text">Registrar / Official Notice</span>
                {/if}
              </td>
              <td class="relevance-cell">{n.statutory_relevance}</td>
              <td>
                {#if n.s127_void_warning}
                  <span class="flag-badge flag-red">s.127 Active Void Trigger</span>
                {:else}
                  <span class="flag-badge flag-gray">Standard Notice</span>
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

  .card-red {
    border-left: 4px solid #c62828;
    background: #fffafa;
  }

  .card-amber {
    border-left: 4px solid #f57f17;
    background: #fffdf7;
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

  .badge-red {
    background: #ffebee;
    color: #c62828;
  }

  .badge-amber {
    background: #fff8e1;
    color: #e65100;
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
    font-weight: 600;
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

  .petition-row {
    background: #fff8f8;
  }

  .bold {
    font-weight: 600;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .type-cell {
    color: #12233b;
  }

  .pet-name {
    color: #c62828;
  }

  .court-sub {
    font-size: 11.5px;
    color: #6b7b8f;
  }

  .relevance-cell {
    font-size: 12px;
    color: #4b5a6c;
    line-height: 1.4;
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

  .flag-gray {
    background: #f0f0f0;
    color: #666666;
  }
</style>
