<script lang="ts">
  import type { ExecutionNode, StagedAction } from '$lib/orchestrator/types';
  import { createEventDispatcher } from 'svelte';

  export let nodes: ExecutionNode[] = [];
  export let activeNodeId: string | undefined = undefined;
  export let stagedActions: StagedAction[] = [];
  export let proofsCount: number = 0;
  export let totalRecoveriesStaged: number = 0;
  export let isCompleted: boolean = false;

  const dispatch = createEventDispatcher<{
    selectNode: { node: ExecutionNode };
  }>();

  interface StepInfo {
    id: string;
    stepNumber: string;
    title: string;
    target: string;
    description: string;
    keyMetric?: string;
  }

  const STEP_METADATA: Record<string, StepInfo> = {
    'NODE-SUPERVISOR-START': {
      id: 'NODE-SUPERVISOR-START',
      stepNumber: '01',
      title: 'Investigation Scope & Directives',
      target: 'Statutory Filings & Master Accounts',
      description: 'Reviews appointment records, Companies House filings, and bank volumes to generate scope.',
      keyMetric: '5 Audit Directives Formulated'
    },
    'NODE-WORKER-SOA': {
      id: 'NODE-WORKER-SOA',
      stepNumber: '02',
      title: 'Statement of Affairs Reconciliation',
      target: 'statement_of_affairs.csv vs filed_accounts.csv',
      description: 'Audits director Statement of Affairs against historical balance sheets for unexplained deficiency shifts.',
      keyMetric: '£475,300 Deficiency Gap Flagged'
    },
    'NODE-WORKER-ASSET': {
      id: 'NODE-WORKER-ASSET',
      stepNumber: '03',
      title: 'Fixed Asset Valuation Audit',
      target: 'fixed_assets.csv & DVLA Records',
      description: 'Audits plant & machinery write-downs and identifies unrecorded company vehicles.',
      keyMetric: '£90,000 Write-down + £15k Vehicle'
    },
    'NODE-WORKER-TUV': {
      id: 'NODE-WORKER-TUV',
      stepNumber: '04',
      title: 'Connected Party & Void Dispositions',
      target: 'bank_transactions.csv (IA 1986 ss.238/127)',
      description: 'Identifies transfers at undervalue and post-petition void transactions.',
      keyMetric: '£64,200 Void Outflows + £231k TUV'
    },
    'NODE-WORKER-REGISTERS': {
      id: 'NODE-WORKER-REGISTERS',
      stepNumber: '05',
      title: 'Public Registers Cross-Check',
      target: 'HM Land Registry & Gazette Notices',
      description: 'Corroborates title deeds, winding-up petition dates, and undisclosed company land.',
      keyMetric: 'Undisclosed Land Asset (£350k)'
    },
    'NODE-WORKER-DEBT': {
      id: 'NODE-WORKER-DEBT',
      stepNumber: '06',
      title: 'Commercial Debt Recovery',
      target: 'commercial_debtors.csv (Late Payment Act)',
      description: 'Calculates statutory interest (8% + BoE base) and compensation on overdue invoices.',
      keyMetric: '£296,040 Statutory Interest'
    }
  };

  const SEQUENCE_ORDER = [
    'NODE-SUPERVISOR-START',
    'NODE-WORKER-SOA',
    'NODE-WORKER-ASSET',
    'NODE-WORKER-TUV',
    'NODE-WORKER-REGISTERS',
    'NODE-WORKER-DEBT'
  ];

  $: activeStepIndex = getActiveStepIndex(nodes);

  function getActiveStepIndex(nodeList: ExecutionNode[]): number {
    for (let i = 0; i < SEQUENCE_ORDER.length; i++) {
      const match = nodeList.find((n) => n.id === SEQUENCE_ORDER[i]);
      if (!match || match.status === 'PENDING' || match.status === 'RUNNING') {
        return i;
      }
    }
    return SEQUENCE_ORDER.length;
  }

  function handleSelect(node: ExecutionNode) {
    dispatch('selectNode', { node });
  }

  function getStepNode(id: string): ExecutionNode | undefined {
    return nodes.find((n) => n.id === id);
  }
</script>

<div class="pipeline-wrapper">
  <!-- Clean Completed Summary Bar (No Neon, No Marketing) -->
  {#if isCompleted}
    <div class="summary-bar">
      <div class="summary-left">
        <span class="status-indicator-dot"></span>
        <span class="summary-title">Investigation Pipeline Complete</span>
        <span class="summary-count">{proofsCount > 0 ? `${proofsCount} invariants verified` : '6 of 6 checks executed'}</span>
      </div>
      <div class="summary-right">
        <span class="realisations-label">Total Realisation Claims Identified:</span>
        <span class="realisations-amount">£{totalRecoveriesStaged.toLocaleString()}</span>
        {#if stagedActions && stagedActions.length > 0}
          <span class="summary-count">({stagedActions.length} claims staged)</span>
        {/if}
      </div>
    </div>
  {/if}

  <!-- Clean Horizontal Pipeline Grid -->
  <div class="steps-row">
    {#each SEQUENCE_ORDER as stepId, idx}
      {@const node = getStepNode(stepId)}
      {@const meta = STEP_METADATA[stepId]}
      {@const isDone = node?.status === 'COMPLETED'}
      {@const isRunning = node?.status === 'RUNNING' || activeNodeId === stepId}
      {@const isCurrent = activeStepIndex === idx && !isDone}
      {@const isDimmed = idx > activeStepIndex}

      <div
        class="step-card"
        class:card-complete={isDone}
        class:card-active={isCurrent || isRunning}
        class:card-dimmed={isDimmed}
        on:click={() => node && handleSelect(node)}
        on:keydown={(e) => e.key === 'Enter' && node && handleSelect(node)}
        role="button"
        tabindex="0"
      >
        <!-- Card Header -->
        <div class="card-header">
          <span class="step-num">{meta.stepNumber}</span>
          <span class="step-status" class:status-done={isDone} class:status-active={isCurrent || isRunning}>
            {#if isDone}
              ● Complete
            {:else if isRunning || isCurrent}
              ● Active
            {:else}
              ○ Pending
            {/if}
          </span>
        </div>

        <!-- Card Title -->
        <h3 class="step-title">{meta.title}</h3>
        <span class="step-target">{meta.target}</span>

        <!-- Description -->
        <p class="step-desc">{meta.description}</p>

        <!-- Result / Metric Badge -->
        <div class="card-footer">
          {#if isDone}
            <div class="finding-badge">
              <span class="finding-text">{meta.keyMetric}</span>
            </div>
            <span class="inspect-link">View Trace &amp; SQL →</span>
          {:else if isCurrent || isRunning}
            <span class="current-label">Ready for review</span>
            <span class="inspect-link">Inspect Contract →</span>
          {:else}
            <span class="pending-label">Waiting for previous step</span>
          {/if}
        </div>
      </div>

      {#if idx < SEQUENCE_ORDER.length - 1}
        <div class="step-connector" class:connector-active={idx < activeStepIndex}>→</div>
      {/if}
    {/each}
  </div>
</div>

<style>
  .pipeline-wrapper {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 24px 32px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    background: #090d16;
    overflow-x: auto;
  }

  /* Clean Summary Bar */
  .summary-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 14px 20px;
    flex-shrink: 0;
  }

  .summary-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .status-indicator-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #10b981;
  }

  .summary-title {
    font-size: 13px;
    font-weight: 700;
    color: #f3f4f6;
  }

  .summary-count {
    font-size: 12px;
    color: #9ca3af;
    padding-left: 8px;
    border-left: 1px solid #374151;
  }

  .summary-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .realisations-label {
    font-size: 12px;
    color: #9ca3af;
  }

  .realisations-amount {
    font-size: 18px;
    font-weight: 800;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #10b981;
  }

  /* Horizontal Steps Row */
  .steps-row {
    display: flex;
    align-items: stretch;
    gap: 12px;
    min-width: 1280px;
    flex: 1;
  }

  /* Step Card */
  .step-card {
    flex: 1;
    min-width: 195px;
    background: #0f172a;
    border: 1px solid #1e293b;
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
    user-select: none;
  }

  .step-card:hover {
    border-color: #3b82f6;
    background: #131d35;
  }

  .step-card.card-complete {
    border-top: 3px solid #10b981;
    background: #0f1929;
  }

  .step-card.card-active {
    border-top: 3px solid #3b82f6;
    border-color: #2563eb;
    background: #111c38;
  }

  .step-card.card-dimmed {
    opacity: 0.4;
    border-color: #1e293b;
    cursor: default;
  }

  .step-card.card-dimmed:hover {
    border-color: #1e293b;
    background: #0f172a;
  }

  /* Card Header */
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .step-num {
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-weight: 700;
    color: #64748b;
  }

  .step-status {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
  }

  .step-status.status-done {
    color: #10b981;
  }

  .step-status.status-active {
    color: #38bdf8;
  }

  /* Card Titles & Desc */
  .step-title {
    margin: 0 0 4px 0;
    font-size: 13px;
    font-weight: 700;
    color: #f8fafc;
    line-height: 1.3;
  }

  .step-target {
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #94a3b8;
    margin-bottom: 10px;
    display: block;
  }

  .step-desc {
    margin: 0;
    font-size: 12px;
    color: #cbd5e1;
    line-height: 1.45;
    flex: 1;
  }

  /* Card Footer */
  .card-footer {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid #1e293b;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .finding-badge {
    background: #064e3b;
    border: 1px solid #059669;
    padding: 6px 8px;
    border-radius: 4px;
  }

  .finding-text {
    font-size: 11px;
    font-weight: 700;
    color: #a7f3d0;
    font-family: 'JetBrains Mono', Consolas, monospace;
    display: block;
    line-height: 1.3;
  }

  .current-label {
    font-size: 11px;
    font-weight: 600;
    color: #38bdf8;
  }

  .pending-label {
    font-size: 11px;
    color: #64748b;
  }

  .inspect-link {
    font-size: 11px;
    color: #60a5fa;
    font-weight: 500;
  }

  /* Arrow Connector */
  .step-connector {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #334155;
    font-size: 16px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .step-connector.connector-active {
    color: #64748b;
  }
</style>
