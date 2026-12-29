<script lang="ts">
  import { MOCK_COMPANIES_HOUSE_DATA } from '$lib/integrations/companies-house/mock-data';
  import type { CompaniesHouseCrossCheckResult } from '$lib/integrations/companies-house/types';

  export let data: CompaniesHouseCrossCheckResult = MOCK_COMPANIES_HOUSE_DATA;
</script>

<div class="tab-pane">
  <div class="section-header">
    <div>
      <h3 class="pane-title">Companies House Public Register &amp; Connected Directorships Cross-Check</h3>
      <p class="pane-subtitle">
        Automated cross-referencing against Companies House official records. Cross-checks officer appointments across multiple entities (identifying s.435 connected entities and phoenix company risks under IA 1986 s.216), Persons with Significant Control (PSC), and registered charges.
      </p>
    </div>
    <div class="status-pill status-{data.profile.company_status}">
      Status: <strong>{data.profile.company_status.toUpperCase()}</strong> (No. {data.profile.company_number})
    </div>
  </div>

  <!-- Priority Cross-Check Findings -->
  <div class="flags-grid">
    {#each data.crossCheckFlags as flag}
      <div class="flag-card flag-{flag.severity}">
        <div class="flag-top">
          <span class="flag-badge badge-{flag.severity}">
            {#if flag.severity === 'red'}
              🔴 HIGH RISK
            {:else if flag.severity === 'amber'}
              🟡 STATUTORY NOTICE
            {:else}
              🟢 VERIFIED
            {/if}
          </span>
          <span class="flag-cat">{flag.category}</span>
        </div>
        <h4 class="flag-title">{flag.title}</h4>
        <p class="flag-detail">{flag.detail}</p>
      </div>
    {/each}
  </div>

  <!-- Company Profile Particulars -->
  <div class="profile-card">
    <h4 class="card-heading">Companies House Entity Details</h4>
    <div class="meta-grid">
      <div class="meta-col">
        <span class="meta-label">Incorporated:</span>
        <span class="meta-val mono">{data.profile.date_of_creation}</span>
      </div>
      <div class="meta-col">
        <span class="meta-label">Jurisdiction:</span>
        <span class="meta-val">{data.profile.jurisdiction}</span>
      </div>
      <div class="meta-col">
        <span class="meta-label">Registered Office:</span>
        <span class="meta-val address-val">{data.profile.registered_office_address}</span>
      </div>
      <div class="meta-col">
        <span class="meta-label">Accounts Overdue:</span>
        <span class="meta-val" class:alert-text={data.profile.accounts.overdue}>
          {data.profile.accounts.overdue ? 'YES (Default)' : 'No'}
        </span>
      </div>
      <div class="meta-col">
        <span class="meta-label">Confirmation Statement:</span>
        <span class="meta-val" class:alert-text={data.profile.confirmation_statement.overdue}>
          {data.profile.confirmation_statement.overdue ? 'YES (Overdue)' : 'Up to Date'}
        </span>
      </div>
    </div>
  </div>

  <!-- Officers & Connected Directorships -->
  <div class="table-section">
    <h4 class="card-heading">Officers &amp; Cross-Directorship Network (IA 1986 s.435 / s.216)</h4>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Officer Name</th>
            <th>Role</th>
            <th>Appointed On</th>
            <th>Other Appointments</th>
            <th>Connected Companies &amp; Phoenix Risk</th>
          </tr>
        </thead>
        <tbody>
          {#each data.officers as o}
            <tr>
              <td class="bold">{o.name}</td>
              <td class="cap">{o.officer_role}</td>
              <td class="mono">{o.appointed_on}</td>
              <td class="mono">{o.other_appointments_count} other directorship(s)</td>
              <td>
                {#if o.connected_companies.length > 0}
                  <div class="connected-list">
                    {#each o.connected_companies as c}
                      <div class="connected-badge" class:phoenix-alert={c.company_name.includes('APEX')}>
                        <span class="co-name">{c.company_name}</span>
                        <span class="co-num mono">({c.company_number})</span>
                        {#if c.company_name.includes('APEX')}
                          <span class="phoenix-tag">⚠️ PHOENIX RISK</span>
                        {/if}
                      </div>
                    {/each}
                  </div>
                {:else}
                  <span class="none-text">No active external directorships</span>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Charges & Mortgages Register -->
  <div class="table-section">
    <h4 class="card-heading">Companies House Charges &amp; Mortgages Register</h4>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Charge Code</th>
            <th>Created Date</th>
            <th>Charge Holder</th>
            <th>Classification</th>
            <th>Assets Covered</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {#each data.charges as ch}
            <tr>
              <td class="mono bold">{ch.charge_code}</td>
              <td class="mono">{ch.created_on}</td>
              <td class="bold">{ch.persons_entitled.join(', ')}</td>
              <td>
                <span class="charge-class" class:qfch-badge={ch.is_qualifying_floating_charge}>
                  {ch.classification}
                </span>
              </td>
              <td class="desc-cell">{ch.assets_covered}</td>
              <td>
                <span class="status-tag status-{ch.status}">{ch.status.toUpperCase()}</span>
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

  .status-pill {
    padding: 6px 14px;
    border-radius: 6px;
    font-size: 13px;
    background: #eef2f7;
    color: #1e3352;
    border: 1px solid #c8d3e0;
  }

  .flags-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 16px;
  }

  .flag-card {
    border-radius: 6px;
    padding: 16px;
    border: 1px solid #d9d3c4;
  }

  .flag-red {
    border-left: 4px solid #c62828;
    background: #fff8f8;
  }

  .flag-amber {
    border-left: 4px solid #f57f17;
    background: #fffdf7;
  }

  .flag-green {
    border-left: 4px solid #2e7d32;
    background: #f8fcf8;
  }

  .flag-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .flag-badge {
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

  .badge-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .flag-cat {
    font-size: 11.5px;
    color: #7b8b9e;
  }

  .flag-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 15.5px;
    color: #12233b;
    margin-bottom: 6px;
  }

  .flag-detail {
    font-size: 12.5px;
    color: #4b5a6c;
    line-height: 1.45;
  }

  .card-heading {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 16.5px;
    color: #12233b;
    margin-bottom: 14px;
  }

  .profile-card {
    background: #faf8f5;
    border: 1px solid #e2ddd3;
    border-radius: 6px;
    padding: 18px 20px;
  }

  .meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }

  .meta-col {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .meta-label {
    font-size: 11px;
    font-weight: 600;
    color: #6b7b8f;
  }

  .meta-val {
    font-size: 13.5px;
    color: #12233b;
    font-weight: 500;
  }

  .alert-text {
    color: #c62828;
    font-weight: 700;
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

  .bold {
    font-weight: 600;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .connected-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .connected-badge {
    background: #eef2f7;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .phoenix-alert {
    background: #ffebee;
    border: 1px solid #ef9a9a;
  }

  .phoenix-tag {
    font-size: 10px;
    font-weight: 700;
    color: #c62828;
    background: #ffffff;
    padding: 1px 4px;
    border-radius: 2px;
  }

  .charge-class {
    font-size: 12px;
    color: #12233b;
  }

  .qfch-badge {
    color: #2e7d32;
    font-weight: 700;
  }

  .status-tag {
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .status-outstanding {
    background: #fff8e1;
    color: #e65100;
  }
</style>
