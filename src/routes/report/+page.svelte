<script lang="ts">
  import {
    SAMPLE_CASE_METADATA,
    SAMPLE_FILED_ACCOUNTS,
    SAMPLE_STATEMENT_OF_AFFAIRS,
    SAMPLE_TRIAL_BALANCE,
    SAMPLE_DEFICIENCY_BRIDGE,
    SAMPLE_FIXED_ASSETS,
    SAMPLE_MONTHLY_FINANCIALS,
    SAMPLE_BANK_TRANSACTIONS,
    SAMPLE_PAYROLL,
    SAMPLE_SHAREHOLDERS,
    SAMPLE_DIRECTORS,
    SAMPLE_BBL,
    SAMPLE_BANK_ACCOUNTS,
    SAMPLE_LATE_PAYMENT_DEBTORS
  } from '$lib/parsers/sample-data';
  import { runFullInvestigation } from '$lib/analysis/findings-aggregator';

  const rawData = {
    metadata: SAMPLE_CASE_METADATA,
    filedAccounts: SAMPLE_FILED_ACCOUNTS,
    statementOfAffairs: SAMPLE_STATEMENT_OF_AFFAIRS,
    trialBalance: SAMPLE_TRIAL_BALANCE || [],
    deficiencyBridge: SAMPLE_DEFICIENCY_BRIDGE,
    fixedAssets: SAMPLE_FIXED_ASSETS,
    monthlyFinancials: SAMPLE_MONTHLY_FINANCIALS,
    bankTransactions: SAMPLE_BANK_TRANSACTIONS,
    payroll: SAMPLE_PAYROLL,
    shareholderRegister: SAMPLE_SHAREHOLDERS,
    directorRegister: SAMPLE_DIRECTORS,
    bbl: SAMPLE_BBL,
    bankAccounts: SAMPLE_BANK_ACCOUNTS
  };

  const investigation = runFullInvestigation(rawData);
  const metadata = rawData.metadata;

  function printReport() {
    window.print();
  }
</script>

<svelte:head>
  <title>Books &amp; Records Review — Findings Report | {metadata.case_reference}</title>
</svelte:head>

<div class="report-wrapper">
  <!-- Top Masthead -->
  <header class="masthead">
    <div class="masthead-inner">
      <div class="masthead-left">
        <div class="masthead-eyebrow">
          <span class="dot"></span>
          <span>Books &amp; Records Review • SIP 2 Investigation Suite</span>
        </div>
        <h1 class="title">
          Investigation Findings &amp; <em>Executive Action Plan</em>
        </h1>
        <p class="masthead-sub">
          Automated vendor review of accounting ledgers, bank transactions, and statutory filings supporting compliance obligations under SIP 2, SIP 7, and SIP 11.
        </p>
      </div>

      <div class="masthead-right no-print">
        <button class="btn-print" on:click={printReport}>
          🖨️ Print / Save as PDF
        </button>
      </div>
    </div>
  </header>

  <!-- Meta Summary Bar -->
  <div class="meta-strip">
    <div class="meta-strip-inner">
      <div class="strip-item">
        <span class="strip-label">CASE REFERENCE</span>
        <span class="strip-val mono">{metadata.case_reference}</span>
      </div>
      <div class="strip-item">
        <span class="strip-label">COMPANY NAME</span>
        <span class="strip-val">{metadata.company_name}</span>
      </div>
      <div class="strip-item">
        <span class="strip-label">OFFICE HOLDER</span>
        <span class="strip-val">{metadata.office_holder_name}</span>
      </div>
      <div class="strip-item">
        <span class="strip-label">APPOINTMENT</span>
        <span class="strip-val">{metadata.appointment_type} ({metadata.jurisdiction}) • {metadata.appointment_date}</span>
      </div>
    </div>
  </div>

  <div class="report-body">
    <!-- Executive Headline Figures -->
    <section class="section">
      <div class="kpi-banner">
        <div class="kpi-card kpi-green">
          <div class="kpi-tag">RECOVERY OPPORTUNITIES</div>
          <div class="kpi-amount">£{investigation.total_recoveries_identified.toLocaleString()}</div>
          <p class="kpi-sub">
            Total quantified estate uplift across s.238 TUV shortfalls, Late Payment Act 1998 statutory interest, and s.176A ring-fencing.
          </p>
        </div>

        <div class="kpi-card kpi-red">
          <div class="kpi-tag">DISCIPLINARY RISK EXPOSURE</div>
          <div class="kpi-amount">£{investigation.total_compliance_risks_exposure.toLocaleString()}</div>
          <p class="kpi-sub">
            Total exposure across unremitted pension deductions, unswept post-appointment funds, BBL misuse, and unexplained deficiency variances.
          </p>
        </div>

        <div class="kpi-card kpi-amber">
          <div class="kpi-tag">INSOLVENCY POINT</div>
          <div class="kpi-amount">{investigation.insolvency_window.month_name || 'Month 7'}</div>
          <p class="kpi-sub">
            {investigation.insolvency_window.trading_on_months} months of continuous trading whilst balance sheet insolvent pre-appointment.
          </p>
        </div>
      </div>
    </section>

    <!-- Findings Shopping List -->
    <section class="section">
      <div class="sec-title-group">
        <h2 class="sec-title">Priority Shopping List of Findings</h2>
        <p class="sec-desc">Discrete recovery opportunities and disciplinary exposure items arranged by urgency.</p>
      </div>

      <div class="table-wrap">
        <table class="report-table">
          <thead>
            <tr>
              <th>Finding &amp; Category</th>
              <th>Statutory Basis</th>
              <th class="num">Quantified Value (£)</th>
              <th>Timeline</th>
              <th>Required Action Plan</th>
            </tr>
          </thead>
          <tbody>
            {#each investigation.findings as f}
              <tr class="priority-row-{f.priority.toLowerCase()}">
                <td>
                  <div class="item-name">{f.title}</div>
                  <div class="item-badge badge-{f.priority.toLowerCase()}">
                    {f.priority.toUpperCase()}: {f.category}
                  </div>
                </td>
                <td class="statute-cell">{f.statutory_basis}</td>
                <td class="num mono bold val-cell">{f.value_display}</td>
                <td class="timeline-cell">{f.timeline}</td>
                <td class="action-cell">
                  <div class="action-text">{f.action_required}</div>
                  <div class="action-sub">{f.detail}</div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Late Payment Interest Quantification Section -->
    <section class="section">
      <div class="sec-title-group">
        <h2 class="sec-title">Late Payment of Commercial Debts (Interest) Act 1998 Audit</h2>
        <p class="sec-desc">
          Statutory interest (8% + Bank of England Base Rate) and fixed compensation calculated on major customer invoices settled after agreed credit terms.
        </p>
      </div>

      <div class="table-wrap">
        <table class="report-table">
          <thead>
            <tr>
              <th>Debtor Name</th>
              <th>Invoice Ref</th>
              <th class="num">Invoice (£)</th>
              <th>Due Date</th>
              <th>Paid Date</th>
              <th class="num">Overdue</th>
              <th class="num">Statutory Interest (£)</th>
              <th class="num">Comp (£)</th>
              <th class="num bold">Total Claim (£)</th>
            </tr>
          </thead>
          <tbody>
            {#each SAMPLE_LATE_PAYMENT_DEBTORS as d}
              <tr>
                <td class="bold">{d.debtor_name}</td>
                <td class="mono">{d.invoice_ref}</td>
                <td class="num mono">£{d.invoice_amount.toLocaleString()}</td>
                <td class="mono">{d.due_date}</td>
                <td class="mono">{d.paid_date || 'At Appt'}</td>
                <td class="num mono">{d.days_overdue}d</td>
                <td class="num mono">£{d.statutory_interest.toLocaleString()}</td>
                <td class="num mono">£{d.statutory_compensation}</td>
                <td class="num mono bold claim-col">£{d.total_claim.toLocaleString()}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Sign-off and Data Reliance Summary -->
    <section class="section">
      <div class="signoff-box">
        <h3 class="signoff-title">Data Reliance &amp; Office Holder Sign-Off</h3>
        <p class="signoff-text">
          This report compiles findings derived from automated analysis of books, records, bank statements, and Companies House filings provided by the case team. The analyses are intended to support the Office Holder's investigation duties under SIP 2 and Common Sanctions Guidance.
        </p>

        <div class="signoff-fields">
          <div class="field">
            <span class="field-label">OFFICE HOLDER SIGNATURE:</span>
            <div class="field-line"></div>
          </div>
          <div class="field">
            <span class="field-label">DATE OF SIGN-OFF:</span>
            <div class="field-line"></div>
          </div>
        </div>
      </div>
    </section>
  </div>
</div>

<style>
  .report-wrapper {
    background: #f7f5f0;
    min-height: 100vh;
    color: #12233b;
  }

  .masthead {
    background: #12233b;
    color: #f7f5f0;
    padding: 48px 24px;
    border-bottom: 3px solid #a9822c;
  }

  .masthead-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 30px;
    flex-wrap: wrap;
  }

  .masthead-eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #c9a75b;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c9a75b;
  }

  .title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-weight: 600;
    font-size: clamp(26px, 4vw, 38px);
    line-height: 1.15;
    margin-bottom: 10px;
  }

  .title em {
    font-style: italic;
    color: #c9a75b;
  }

  .masthead-sub {
    font-size: 14.5px;
    color: #b9c3d4;
    max-width: 720px;
  }

  .btn-print {
    background: #a9822c;
    color: #12233b;
    border: none;
    padding: 10px 18px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }

  .btn-print:hover {
    background: #c9a75b;
  }

  .meta-strip {
    background: #1e3352;
    color: #f7f5f0;
    border-bottom: 1px solid rgba(201, 167, 91, 0.4);
    padding: 14px 24px;
  }

  .meta-strip-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }

  .strip-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .strip-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    color: #c9a75b;
  }

  .strip-val {
    font-size: 13.5px;
    font-weight: 500;
  }

  .report-body {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 24px;
    display: flex;
    flex-direction: column;
    gap: 40px;
  }

  .kpi-banner {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
  }

  .kpi-card {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 6px rgba(18, 35, 59, 0.04);
  }

  .kpi-green {
    border-top: 4px solid #2e7d32;
  }

  .kpi-red {
    border-top: 4px solid #c62828;
  }

  .kpi-amber {
    border-top: 4px solid #f57f17;
  }

  .kpi-tag {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #6b7b8f;
    margin-bottom: 8px;
  }

  .kpi-amount {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 34px;
    font-weight: 700;
    color: #12233b;
    line-height: 1.1;
    margin-bottom: 8px;
  }

  .kpi-sub {
    font-size: 13px;
    color: #5b6b7f;
    line-height: 1.45;
  }

  .sec-title-group {
    margin-bottom: 18px;
  }

  .sec-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 22px;
    color: #12233b;
    margin-bottom: 4px;
  }

  .sec-desc {
    font-size: 14px;
    color: #5b6b7f;
  }

  .table-wrap {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    overflow-x: auto;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  }

  .report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .report-table th {
    background: #f4f1ea;
    color: #12233b;
    text-align: left;
    padding: 12px 14px;
    font-weight: 600;
    border-bottom: 2px solid #d9d3c4;
  }

  .report-table td {
    padding: 12px 14px;
    border-bottom: 1px solid #e8e3d5;
    vertical-align: top;
  }

  .priority-row-red {
    background: #fffafa;
  }

  .priority-row-green {
    background: #f9fdfa;
  }

  .priority-row-amber {
    background: #fffdf7;
  }

  .item-name {
    font-weight: 700;
    color: #12233b;
    margin-bottom: 4px;
  }

  .item-badge {
    display: inline-block;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .badge-red {
    background: #ffebee;
    color: #c62828;
  }

  .badge-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .badge-amber {
    background: #fff8e1;
    color: #e65100;
  }

  .statute-cell {
    font-size: 12px;
    color: #5b6b7f;
  }

  .timeline-cell {
    font-size: 12px;
    font-weight: 600;
    color: #12233b;
    white-space: nowrap;
  }

  .action-text {
    font-weight: 600;
    color: #8a3b14;
    margin-bottom: 4px;
  }

  .action-sub {
    font-size: 12px;
    color: #5b6b7f;
    line-height: 1.4;
  }

  .claim-col {
    color: #2e7d32;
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

  .signoff-box {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 28px;
  }

  .signoff-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 18px;
    color: #12233b;
    margin-bottom: 8px;
  }

  .signoff-text {
    font-size: 13.5px;
    color: #5b6b7f;
    line-height: 1.6;
    margin-bottom: 30px;
  }

  .signoff-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }

  .field-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #8a96a6;
    margin-bottom: 30px;
    display: block;
  }

  .field-line {
    border-bottom: 1px solid #12233b;
    height: 1px;
  }

  @media print {
    .no-print {
      display: none !important;
    }
    .report-wrapper {
      background: #ffffff !important;
    }
    .report-body {
      padding: 0 !important;
    }
  }
</style>
