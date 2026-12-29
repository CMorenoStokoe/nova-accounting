<script lang="ts">
  import type { OrchestrationRun, StagedAction } from '$lib/orchestrator/types';
  import { createEventDispatcher } from 'svelte';

  export let run: OrchestrationRun;
  export let stagedActions: StagedAction[] = [];
  export let isExecuting = false;

  const dispatch = createEventDispatcher<{
    startProcess: void;
    nextStep: void;
    reset: void;
  }>();

  const STEP_NAMES = [
    'Investigation Scope & Directives',
    'Statement of Affairs Reconciliation',
    'Fixed Asset Valuation Audit',
    'Connected Party & Void Dispositions',
    'Public Registers Cross-Check',
    'Commercial Debt Recovery'
  ];

  $: completedCount = run.nodes.filter((n) => n.status === 'COMPLETED').length;
  $: isUnstarted = completedCount === 0 && run.status === 'IDLE';
  $: allNodesCompleted = completedCount === 6;
  $: isFullyCommitted = allNodesCompleted && (run.status === 'COMPLETED' || (stagedActions.length > 0 && stagedActions.every((a) => a.status === 'COMMITTED')));
  $: currentStepName = STEP_NAMES[Math.min(completedCount, STEP_NAMES.length - 1)];

  function handleStartProcess() {
    dispatch('startProcess');
  }

  function handleNextStep() {
    dispatch('nextStep');
  }

  function handleReset() {
    dispatch('reset');
  }
</script>

<footer class="control-footer">
  <div class="footer-left">
    <div class="status-indicator">
      {#if isUnstarted}
        <span class="status-dot dot-gray"></span>
        <span class="status-text">Pipeline Idle</span>
      {:else if isFullyCommitted}
        <span class="status-dot dot-green"></span>
        <span class="status-text">Completed</span>
      {:else if isExecuting}
        <span class="status-dot dot-blue"></span>
        <span class="status-text">Executing</span>
      {:else}
        <span class="status-dot dot-amber"></span>
        <span class="status-text">Step {Math.min(completedCount + 1, 6)} of 6</span>
      {/if}
    </div>

    <div class="step-summary">
      {#if isExecuting}
        <span class="step-label">Running analysis against case ledgers...</span>
      {:else if isUnstarted}
        <span class="step-label">Ready to run forensic audit on Apex Precision Engineering Ltd</span>
      {:else if isFullyCommitted}
        <span class="step-label">All statutory realisations committed to case files</span>
      {:else if allNodesCompleted}
        <span class="step-label">All checks complete. Ready to commit findings to estate ledger.</span>
      {:else}
        <span class="step-label">Active: <strong>{currentStepName}</strong></span>
      {/if}
    </div>
  </div>

  <div class="footer-right">
    <button class="btn-secondary" on:click={handleReset} disabled={isExecuting}>
      Reset
    </button>

    {#if isUnstarted}
      <button class="btn-primary" on:click={handleStartProcess} disabled={isExecuting}>
        Start Investigation ➔
      </button>
    {:else if isExecuting}
      <button class="btn-primary btn-busy" disabled>
        Processing...
      </button>
    {:else if isFullyCommitted}
      <button class="btn-primary btn-done" disabled>
        ✓ All Claims Committed
      </button>
    {:else if allNodesCompleted}
      <button class="btn-primary" on:click={handleNextStep} disabled={isExecuting}>
        Commit Findings ➔
      </button>
    {:else}
      <button class="btn-primary" on:click={handleNextStep} disabled={isExecuting}>
        Advance Step ➔
      </button>
    {/if}
  </div>
</footer>

<style>
  .control-footer {
    height: 52px;
    background: #0b1120;
    border-top: 1px solid #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 24px;
    flex-shrink: 0;
    box-sizing: border-box;
    z-index: 50;
  }

  .footer-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .status-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-weight: 700;
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .dot-gray { background: #64748b; }
  .dot-green { background: #10b981; }
  .dot-blue { background: #38bdf8; }
  .dot-amber { background: #f59e0b; }

  .status-text {
    color: #e2e8f0;
  }

  .step-summary {
    font-size: 12px;
    color: #94a3b8;
    padding-left: 16px;
    border-left: 1px solid #1e293b;
  }

  .step-label strong {
    color: #f8fafc;
  }

  .footer-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .btn-secondary {
    background: #1e293b;
    border: 1px solid #334155;
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 14px;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
  }

  .btn-secondary:hover:not(:disabled) {
    background: #334155;
    color: #f8fafc;
  }

  .btn-primary {
    background: #2563eb;
    border: 1px solid #1d4ed8;
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    padding: 6px 16px;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
  }

  .btn-primary:hover:not(:disabled) {
    background: #1d4ed8;
  }

  .btn-busy {
    background: #1e3a8a;
    border-color: #1e40af;
    color: #93c5fd;
    cursor: not-allowed;
  }

  .btn-done {
    background: #065f46;
    border-color: #047857;
    color: #a7f3d0;
    cursor: default;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
