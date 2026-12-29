<script lang="ts">
  import type { CaseMetadata, InvestigationSummary } from '$lib/types';

  export let metadata: CaseMetadata;
  export let investigation: InvestigationSummary;
</script>

<div class="overview-grid">
  <!-- Case Metadata Card -->
  <div class="card meta-card">
    <div class="card-eyebrow">CASE PARTICULARS</div>
    <h2 class="company-name">{metadata.company_name}</h2>
    <div class="meta-rows">
      <div class="meta-row">
        <span class="meta-label">Case Reference:</span>
        <span class="meta-value mono">{metadata.case_reference}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Appointed Office Holder:</span>
        <span class="meta-value">{metadata.office_holder_name}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Appointment Type &amp; Jurisdiction:</span>
        <span class="meta-value">{metadata.appointment_type} • {metadata.jurisdiction}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Appointment Date:</span>
        <span class="meta-value mono">{metadata.appointment_date}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Industry Sector:</span>
        <span class="meta-value">{metadata.sector || 'Manufacturing / Commercial'}</span>
      </div>
    </div>
  </div>

  <!-- Metric 1: Total Recoveries Identified -->
  <div class="card stat-card recovery-card">
    <div class="stat-header">
      <span class="stat-icon">💰</span>
      <span class="stat-tag tag-green">RECOVERY OPPORTUNITY</span>
    </div>
    <div class="stat-value">£{investigation.total_recoveries_identified.toLocaleString()}</div>
    <div class="stat-title">Total Recoveries Identified</div>
    <p class="stat-desc">
      Quantified recoveries across s.238 TUV preferences, Late Payment Act 1998 statutory interest, and prescribed part ring-fencing.
    </p>
  </div>

  <!-- Metric 2: Compliance Risks / Exposure -->
  <div class="card stat-card risk-card">
    <div class="stat-header">
      <span class="stat-icon">⚠️</span>
      <span class="stat-tag tag-red">DISCIPLINARY RISK</span>
    </div>
    <div class="stat-value">£{investigation.total_compliance_risks_exposure.toLocaleString()}</div>
    <div class="stat-title">Compliance Risk Exposure</div>
    <p class="stat-desc">
      Unremitted pension deductions, unswept post-appointment trading funds, BBL misuse, and unexplained deficiency variances.
    </p>
  </div>

  <!-- Metric 3: Insolvency Trajectory -->
  <div class="card stat-card window-card">
    <div class="stat-header">
      <span class="stat-icon">📅</span>
      <span class="stat-tag tag-amber">INSOLVENCY POINT</span>
    </div>
    <div class="stat-value">
      {investigation.insolvency_window.month_name || 'N/A'}
    </div>
    <div class="stat-title">
      Trading-on Duration: {investigation.insolvency_window.trading_on_months} months
    </div>
    <p class="stat-desc">
      Date where balance-sheet insolvency first emerged, defining the director conduct liability and trading-on scrutiny window.
    </p>
  </div>
</div>

<style>
  .overview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
    margin-bottom: 24px;
  }

  .card {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 6px rgba(18, 35, 59, 0.04);
  }

  .meta-card {
    grid-column: span 1;
    background: #fbfaf7;
    border-left: 4px solid #12233b;
  }

  .card-eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #8a96a6;
    margin-bottom: 6px;
  }

  .company-name {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 22px;
    color: #12233b;
    margin-bottom: 16px;
  }

  .meta-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 13.5px;
  }

  .meta-row {
    display: flex;
    justify-content: space-between;
    padding-bottom: 6px;
    border-bottom: 1px dashed #e8e3d5;
  }

  .meta-label {
    color: #5b6b7f;
  }

  .meta-value {
    color: #12233b;
    font-weight: 500;
  }

  .mono {
    font-family: 'JetBrains Mono', monospace;
  }

  .stat-card {
    display: flex;
    flex-direction: column;
  }

  .recovery-card {
    border-top: 4px solid #2e7d32;
    background: #fdfefd;
  }

  .risk-card {
    border-top: 4px solid #c62828;
    background: #fffdfd;
  }

  .window-card {
    border-top: 4px solid #f57f17;
    background: #fffdfa;
  }

  .stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .stat-icon {
    font-size: 22px;
  }

  .stat-tag {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    padding: 3px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .tag-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .tag-red {
    background: #ffebee;
    color: #c62828;
  }

  .tag-amber {
    background: #fff8e1;
    color: #f57f17;
  }

  .stat-value {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 32px;
    font-weight: 700;
    color: #12233b;
    line-height: 1.1;
    margin-bottom: 6px;
  }

  .stat-title {
    font-size: 14px;
    font-weight: 600;
    color: #1e3352;
    margin-bottom: 8px;
  }

  .stat-desc {
    font-size: 12.5px;
    color: #5b6b7f;
    line-height: 1.5;
    margin-top: auto;
  }
</style>
