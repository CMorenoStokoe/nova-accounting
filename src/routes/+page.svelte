<script lang="ts">
  import { onMount } from 'svelte';
  import OrchestrationGraph from '$lib/components/orchestration/OrchestrationGraph.svelte';
  import HumanReviewPanel from '$lib/components/orchestration/HumanReviewPanel.svelte';
  import NodeInspectorModal from '$lib/components/orchestration/NodeInspectorModal.svelte';
  import type {
    ExecutionNode,
    OrchestrationRun,
    StagedAction
  } from '$lib/orchestrator/types';

  let run: OrchestrationRun | null = null;
  let stagedActions: StagedAction[] = [];
  let selectedNode: ExecutionNode | null = null;
  let isInspectorOpen = false;
  let isExecuting = false;
  let notificationMsg = '';

  onMount(async () => {
    await fetchState();
  });

  async function fetchState() {
    try {
      const res = await fetch('/api/orchestrate');
      if (res.ok) {
        const data = await res.json();
        run = data.run;
        stagedActions = data.sandboxActions || [];
        if (selectedNode) {
          selectedNode = run?.nodes.find((n) => n.id === selectedNode?.id) || null;
        }
      }
    } catch (e) {
      console.error('Error fetching state:', e);
    }
  }

  function showToast(msg: string) {
    notificationMsg = msg;
    setTimeout(() => {
      if (notificationMsg === msg) notificationMsg = '';
    }, 3500);
  }

  async function handleStartProcess() {
    isExecuting = true;
    showToast('Starting investigation pipeline...');
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'step', nodeId: 'NODE-SUPERVISOR-START' })
      });
      const data = await res.json();
      if (data.success) {
        run = data.run;
        stagedActions = data.sandboxActions || [];
        showToast('Investigation initialized. Ready to audit Statement of Affairs.');
      } else {
        showToast('Start failed: ' + (data.error || 'Failed'));
      }
    } catch (e: unknown) {
      showToast('Error: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      isExecuting = false;
    }
  }

  async function handleNextStep() {
    if (!run) return;
    isExecuting = true;
    showToast('Executing next statutory check...');
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'step', nodeId: 'next' })
      });
      const data = await res.json();
      if (data.success) {
        run = data.run;
        stagedActions = data.sandboxActions || [];
        if (selectedNode) {
          selectedNode = run?.nodes.find((n) => n.id === selectedNode?.id) || null;
        }
        if (data.completed) {
          showToast('All recovery claims committed to estate records.');
        } else {
          showToast(`Completed: ${data.node?.label || 'Step'}.`);
        }
      } else {
        showToast('Step error: ' + (data.error || 'Failed'));
      }
    } catch (e: unknown) {
      showToast('Error: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      isExecuting = false;
    }
  }

  async function handleReset() {
    isExecuting = true;
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' })
      });
      const data = await res.json();
      run = data.run;
      stagedActions = [];
      selectedNode = null;
      isInspectorOpen = false;
      showToast('Pipeline reset.');
    } catch (e) {
      console.error(e);
    } finally {
      isExecuting = false;
    }
  }

  async function handleApproveAction(event: CustomEvent<{ actionId: string }>) {
    const { actionId } = event.detail;
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'commit_action', actionId, notes: 'Approved by Insolvency Practitioner' })
      });
      const data = await res.json();
      if (data.success) {
        run = data.run;
        stagedActions = data.sandboxActions || [];
        if (selectedNode) {
          selectedNode = run?.nodes.find((n) => n.id === selectedNode?.id) || null;
        }
        showToast(`Action ${actionId} approved & committed.`);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function handleRejectAction(event: CustomEvent<{ actionId: string }>) {
    const { actionId } = event.detail;
    try {
      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject_action', actionId, notes: 'Rejected by Insolvency Practitioner' })
      });
      const data = await res.json();
      if (data.success) {
        run = data.run;
        stagedActions = data.sandboxActions || [];
        if (selectedNode) {
          selectedNode = run?.nodes.find((n) => n.id === selectedNode?.id) || null;
        }
        showToast(`Action ${actionId} dismissed.`);
      }
    } catch (e) {
      console.error(e);
    }
  }

  function handleSelectNode(event: CustomEvent<{ node: ExecutionNode }>) {
    selectedNode = event.detail.node;
    isInspectorOpen = true;
  }

  $: totalRecoveries = run?.summary?.totalRecoveriesStaged || 0;
  $: isCompleted = Boolean(run?.status === 'COMPLETED' || (stagedActions.length > 0 && stagedActions.every((a) => a.status === 'COMMITTED')));
</script>

<svelte:head>
  <title>Nova Accounting | Forensic Pipeline Demo</title>
</svelte:head>

<div class="app-shell">
  <!-- Clean Header (42px) -->
  <header class="top-nav">
    <div class="nav-left">
      <span class="product-title">NOVA ACCOUNTING</span>
      <span class="nav-divider">/</span>
      <span class="case-badge">Apex Precision Engineering Ltd (CVL-2023-0231)</span>
    </div>

    {#if run}
      <div class="nav-right">
        <div class="stat-pill">
          <span class="stat-lbl">STATUS:</span>
          <span class="stat-val">{isCompleted ? 'COMPLETED' : run.status}</span>
        </div>
        <div class="stat-pill">
          <span class="stat-lbl">RECOVERIES:</span>
          <span class="stat-val stat-green">£{totalRecoveries.toLocaleString()}</span>
        </div>
      </div>
    {/if}
  </header>

  <!-- Clean Notification Toast -->
  {#if notificationMsg}
    <div class="toast-bar">
      <span>{notificationMsg}</span>
    </div>
  {/if}

  <!-- Main Pipeline Viewport -->
  <main class="pipeline-viewport">
    {#if run}
      <OrchestrationGraph
        nodes={run.nodes}
        activeNodeId={run.activeNodeId}
        {stagedActions}
        proofsCount={run.summary.proofsVerifiedCount}
        totalRecoveriesStaged={totalRecoveries}
        {isCompleted}
        on:selectNode={handleSelectNode}
      />
    {:else}
      <div class="loading-state">
        <p>Loading case data and initializing pipeline...</p>
      </div>
    {/if}
  </main>

  <!-- Fixed Bottom Control Bar -->
  {#if run}
    <HumanReviewPanel
      {run}
      {stagedActions}
      {isExecuting}
      on:startProcess={handleStartProcess}
      on:nextStep={handleNextStep}
      on:reset={handleReset}
    />
  {/if}

  <!-- Node Inspector Drawer -->
  {#if selectedNode}
    <NodeInspectorModal
      node={selectedNode}
      isOpen={isInspectorOpen}
      on:close={() => (isInspectorOpen = false)}
      on:approveAction={handleApproveAction}
      on:rejectAction={handleRejectAction}
    />
  {/if}
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    background: #090d16 !important;
    color: #e5e7eb !important;
    overflow: hidden !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  .app-shell {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: #090d16;
    overflow: hidden;
  }

  /* Top Navigation */
  .top-nav {
    height: 42px;
    background: #0b1120;
    border-bottom: 1px solid #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 100;
  }

  .nav-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .product-title {
    font-size: 12px;
    font-weight: 800;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #f8fafc;
    letter-spacing: 0.5px;
  }

  .nav-divider {
    color: #475569;
    font-size: 13px;
  }

  .case-badge {
    font-size: 11px;
    color: #94a3b8;
    background: #1e293b;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', Consolas, monospace;
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .stat-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
  }

  .stat-lbl {
    color: #64748b;
    font-weight: 700;
  }

  .stat-val {
    color: #f1f5f9;
    font-weight: 700;
  }

  .stat-green {
    color: #10b981;
  }

  /* Toast Bar */
  .toast-bar {
    position: fixed;
    top: 48px;
    right: 24px;
    background: #1e293b;
    border: 1px solid #334155;
    color: #f8fafc;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    z-index: 10000;
  }

  /* Viewport */
  .pipeline-viewport {
    flex: 1;
    height: calc(100vh - 42px - 52px);
    overflow: hidden;
    position: relative;
    background: #090d16;
  }

  .loading-state {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 13px;
  }
</style>
