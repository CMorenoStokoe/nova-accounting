<script lang="ts">
  import type { CaseMetadata } from '$lib/types';

  export let metadata: Partial<CaseMetadata> = {};
  export let activeTab: string = 'dashboard';
  export let onSelectTab: (tab: string) => void = () => {};
  export let onLoadSample: () => void = () => {};
  export let onOpenUpload: () => void = () => {};
  export let onDownloadExcel: () => void = () => {};
  export let isExporting: boolean = false;
</script>

<header class="masthead">
  <div class="top-bar">
    <div class="brand">
      <span class="brand-icon">⚖️</span>
      <div class="brand-text">
        <span class="brand-title">NOVA ACCOUNTING</span>
        <span class="brand-sub">SIP 2 Investigation Suite &amp; Books &amp; Records Review</span>
      </div>
    </div>

    <div class="case-badge">
      <span class="dot"></span>
      <span class="badge-ref">{metadata.case_reference || 'CASE-001'}</span>
      <span class="badge-sep">•</span>
      <span class="badge-company">{metadata.company_name || 'Active Case'}</span>
      <span class="badge-type">{metadata.appointment_type || 'CVL'} ({metadata.jurisdiction || 'E&W'})</span>
    </div>

    <div class="actions">
      <button class="btn btn-secondary" on:click={onLoadSample} title="Reload sample case CVL-2023-0231">
        Sample Case
      </button>
      <button class="btn btn-secondary" on:click={onOpenUpload} title="Upload CSV and JSON files">
        Upload Files
      </button>
      <button class="btn btn-primary" on:click={onDownloadExcel} disabled={isExporting}>
        {#if isExporting}
          Populating XLSX...
        {:else}
          Export Populated Excel (.xlsx)
        {/if}
      </button>
    </div>
  </div>

  <nav class="nav-bar">
    <button class="nav-item" class:active={activeTab === 'dashboard'} on:click={() => onSelectTab('dashboard')}>
      Executive Dashboard
    </button>
    <button class="nav-item" class:active={activeTab === 'shopping-list'} on:click={() => onSelectTab('shopping-list')}>
      Findings Shopping List
    </button>
    <button class="nav-item" class:active={activeTab === 'soa'} on:click={() => onSelectTab('soa')}>
      SoA Reconciliation
    </button>
    <button class="nav-item" class:active={activeTab === 'assets'} on:click={() => onSelectTab('assets')}>
      Asset Valuation Gaps
    </button>
    <button class="nav-item" class:active={activeTab === 'connected'} on:click={() => onSelectTab('connected')}>
      Connected Parties (s.435)
    </button>
    <button class="nav-item" class:active={activeTab === 'insolvency'} on:click={() => onSelectTab('insolvency')}>
      Insolvency Window
    </button>
    <button class="nav-item" class:active={activeTab === 'tuv'} on:click={() => onSelectTab('tuv')}>
      TUV Screen (s.238/339)
    </button>
    <button class="nav-item" class:active={activeTab === 'pensions-cash'} on:click={() => onSelectTab('pensions-cash')}>
      Pensions &amp; SIP 11 Cash
    </button>
    <button class="nav-item" class:active={activeTab === 'bbl'} on:click={() => onSelectTab('bbl')}>
      BBL Loan Review
    </button>
    <button class="nav-item" class:active={activeTab === 'late-payment'} on:click={() => onSelectTab('late-payment')}>
      Late Payment Act 1998
    </button>
    <button class="nav-item nav-ext" class:active={activeTab === 'companies-house'} on:click={() => onSelectTab('companies-house')}>
      Companies House API
    </button>
    <button class="nav-item nav-ext" class:active={activeTab === 'land-registry'} on:click={() => onSelectTab('land-registry')}>
      Land Registry Titles
    </button>
    <button class="nav-item nav-ext" class:active={activeTab === 'gazette'} on:click={() => onSelectTab('gazette')}>
      London Gazette Notices
    </button>
    <a href="/orchestration" class="nav-link nav-highlight">
      🤖 Multi-Agent Orchestrator
    </a>
    <a href="/report" class="nav-link" target="_blank">
      Executive Findings Report ↗
    </a>
    <a href="/methodology" class="nav-link">
      Methodology &amp; Sanctions
    </a>
  </nav>
</header>

<style>
  .masthead {
    background: #12233b;
    color: #f7f5f0;
    border-bottom: 2px solid #a9822c;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .top-bar {
    max-width: 1400px;
    margin: 0 auto;
    padding: 16px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .brand-icon {
    font-size: 28px;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
  }

  .brand-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-weight: 700;
    font-size: 20px;
    letter-spacing: 0.05em;
    color: #f7f5f0;
  }

  .brand-sub {
    font-size: 11.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #c9a75b;
  }

  .case-badge {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(201, 167, 91, 0.35);
    padding: 6px 14px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-family: 'JetBrains Mono', monospace;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #4ade80;
    box-shadow: 0 0 8px #4ade80;
  }

  .badge-ref {
    font-weight: 600;
    color: #c9a75b;
  }

  .badge-company {
    color: #ffffff;
  }

  .badge-type {
    background: #a9822c;
    color: #12233b;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 700;
    font-size: 11px;
  }

  .actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .btn {
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: 'Inter', sans-serif;
  }

  .btn-primary {
    background: #a9822c;
    color: #12233b;
  }

  .btn-primary:hover:not(:disabled) {
    background: #c9a75b;
    transform: translateY(-1px);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.1);
    color: #f7f5f0;
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .btn-secondary:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .nav-bar {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 24px;
    display: flex;
    overflow-x: auto;
    gap: 4px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .nav-item {
    background: transparent;
    border: none;
    color: #b9c3d4;
    padding: 12px 14px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    position: relative;
    transition: color 0.15s;
    font-family: 'Inter', sans-serif;
  }

  .nav-item:hover {
    color: #ffffff;
  }

  .nav-item.active {
    color: #c9a75b;
    font-weight: 600;
  }

  .nav-ext {
    color: #d1b87c;
  }

  .nav-item.active::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 12px;
    right: 12px;
    height: 3px;
    background: #c9a75b;
    border-radius: 2px 2px 0 0;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    color: #a9822c;
    text-decoration: none;
    padding: 12px 14px;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    margin-left: auto;
  }

  .nav-link:hover {
    color: #e2ba64;
    text-decoration: underline;
  }

  .nav-highlight {
    background: #1b4d3e !important;
    color: #ffffff !important;
    font-weight: 700 !important;
    border-radius: 4px;
    padding: 6px 12px;
    margin: 4px 6px;
    text-decoration: none !important;
    border: 1px solid #236551;
  }

  .nav-highlight:hover {
    background: #236551 !important;
    color: #ffffff !important;
  }
</style>
