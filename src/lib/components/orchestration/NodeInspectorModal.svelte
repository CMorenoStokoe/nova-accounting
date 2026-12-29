<script lang="ts">
  import type { ExecutionNode } from '$lib/orchestrator/types';
  import { createEventDispatcher } from 'svelte';

  export let node: ExecutionNode;
  export let isOpen = false;

  const dispatch = createEventDispatcher<{
    close: void;
    approveAction: { actionId: string };
    rejectAction: { actionId: string };
  }>();

  type TabKey = 'queries' | 'proofs' | 'recoveries';
  let activeTab: TabKey = 'queries';

  function handleClose() {
    dispatch('close');
  }

  function handleApprove(actionId: string) {
    dispatch('approveAction', { actionId });
  }

  function handleReject(actionId: string) {
    dispatch('rejectAction', { actionId });
  }
</script>

{#if isOpen}
  <div
    class="drawer-backdrop"
    on:click|self={handleClose}
    on:keydown={(e) => e.key === 'Escape' && handleClose()}
    role="button"
    tabindex="0"
  >
    <aside class="drawer-panel">
      <!-- Drawer Header -->
      <div class="drawer-header">
        <div>
          <span class="step-badge">{node.id}</span>
          <h2 class="drawer-title">{node.label}</h2>
        </div>
        <button class="btn-close" on:click={handleClose} title="Close (Esc)">✕</button>
      </div>

      <!-- Navigation Tabs -->
      <div class="tab-strip">
        <button
          class="tab-btn"
          class:tab-active={activeTab === 'queries'}
          on:click={() => (activeTab = 'queries')}
        >
          SQL &amp; Data Traces ({node.toolCalls?.length || 0})
        </button>
        <button
          class="tab-btn"
          class:tab-active={activeTab === 'proofs'}
          on:click={() => (activeTab = 'proofs')}
        >
          Verified Invariants ({node.proofs?.length || 0})
        </button>
        <button
          class="tab-btn"
          class:tab-active={activeTab === 'recoveries'}
          on:click={() => (activeTab = 'recoveries')}
        >
          Staged Actions ({node.stagedChanges?.length || 0})
        </button>
      </div>

      <!-- Drawer Content -->
      <div class="drawer-content">
        {#if activeTab === 'queries'}
          <div class="tab-pane">
            {#if node.toolCalls && node.toolCalls.length > 0}
              {#each node.toolCalls as call, idx}
                <div class="trace-card">
                  <div class="trace-header">
                    <span class="tool-name">{call.toolName}</span>
                    <span class="trace-timing">{call.durationMs}ms</span>
                  </div>

                  {#if call.queryOrPath}
                    <div class="code-block">
                      <span class="code-label">Query / Resource</span>
                      <code>{call.queryOrPath}</code>
                    </div>
                  {/if}

                  {#if call.provenance}
                    <div class="provenance-strip">
                      <span class="prov-item">Source: <code>{call.provenance.sourcePath}</code></span>
                      <span class="prov-item">Rows: <code>{call.provenance.rawRowCount}</code></span>
                      <span class="prov-item">SHA-256: <code>{call.provenance.dataSha256.slice(0, 16)}...</code></span>
                    </div>
                  {/if}

                  <div class="trace-summary">
                    {call.resultSummary}
                  </div>
                </div>
              {/each}
            {:else}
              <div class="empty-state">
                <p>No queries or file reads executed yet for this step.</p>
              </div>
            {/if}
          </div>
        {:else if activeTab === 'proofs'}
          <div class="tab-pane">
            {#if node.proofs && node.proofs.length > 0}
              {#each node.proofs as proof}
                <div class="proof-card" class:proof-pass={proof.passed}>
                  <div class="proof-header">
                    <span class="proof-status">{proof.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                    <span class="proof-title">{proof.title}</span>
                  </div>
                  <p class="proof-assertion">{proof.assertion}</p>
                  <p class="proof-details">{proof.details}</p>
                  {#if proof.checksum}
                    <div class="checksum-block">
                      Checksum: <code>{proof.checksum}</code>
                    </div>
                  {/if}
                </div>
              {/each}
            {:else}
              <div class="empty-state">
                <p>No mathematical proofs generated yet for this step.</p>
              </div>
            {/if}
          </div>
        {:else if activeTab === 'recoveries'}
          <div class="tab-pane">
            {#if node.stagedChanges && node.stagedChanges.length > 0}
              {#each node.stagedChanges as action}
                <div class="action-card">
                  <div class="action-header">
                    <span class="action-title">{action.title}</span>
                    <span class="action-impact">
                      {action.monetaryImpact > 0 ? `+£${action.monetaryImpact.toLocaleString()}` : 'Procedural'}
                    </span>
                  </div>
                  <div class="action-meta">
                    <span>Target: <strong>{action.targetEntity}</strong></span>
                    <span>Basis: <strong>{action.statutoryBasis}</strong></span>
                  </div>
                  <p class="action-diff">{action.diffSummary}</p>

                  <div class="action-status-row">
                    <span class="action-badge status-{action.status.toLowerCase()}">{action.status}</span>
                    {#if action.status === 'STAGED_PENDING_APPROVAL'}
                      <div class="action-btn-group">
                        <button class="btn-approve" on:click={() => handleApprove(action.id)}>Approve</button>
                        <button class="btn-reject" on:click={() => handleReject(action.id)}>Dismiss</button>
                      </div>
                    {/if}
                  </div>
                </div>
              {/each}
            {:else}
              <div class="empty-state">
                <p>No staged adjustments or recovery proposals for this step.</p>
              </div>
            {/if}
          </div>
        {/if}
      </div>
    </aside>
  </div>
{/if}

<style>
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    z-index: 1000;
    display: flex;
    justify-content: flex-end;
  }

  .drawer-panel {
    width: 580px;
    max-width: 90vw;
    height: 100vh;
    background: #0d1322;
    border-left: 1px solid #1e293b;
    display: flex;
    flex-direction: column;
    box-shadow: -4px 0 24px rgba(0, 0, 0, 0.5);
  }

  .drawer-header {
    padding: 20px 24px;
    border-bottom: 1px solid #1e293b;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .step-badge {
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #38bdf8;
  }

  .drawer-title {
    margin: 4px 0 0 0;
    font-size: 16px;
    font-weight: 700;
    color: #f8fafc;
  }

  .btn-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 18px;
    cursor: pointer;
    padding: 4px 8px;
  }

  .btn-close:hover {
    color: #f8fafc;
  }

  /* Tabs */
  .tab-strip {
    display: flex;
    border-bottom: 1px solid #1e293b;
    background: #090d16;
  }

  .tab-btn {
    flex: 1;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 12px 14px;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    cursor: pointer;
  }

  .tab-btn:hover {
    color: #e2e8f0;
  }

  .tab-btn.tab-active {
    color: #38bdf8;
    border-bottom-color: #38bdf8;
    background: #0d1322;
  }

  /* Content */
  .drawer-content {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px;
  }

  .tab-pane {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  /* Cards */
  .trace-card, .proof-card, .action-card {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 6px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .trace-header, .proof-header, .action-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .tool-name, .proof-title, .action-title {
    font-size: 13px;
    font-weight: 700;
    color: #f3f4f6;
  }

  .trace-timing {
    font-size: 11px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #9ca3af;
  }

  .code-block {
    background: #030712;
    border: 1px solid #1f2937;
    border-radius: 4px;
    padding: 8px 10px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-size: 11px;
    color: #38bdf8;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-all;
  }

  .code-label {
    display: block;
    font-size: 10px;
    color: #6b7280;
    margin-bottom: 4px;
  }

  .provenance-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 11px;
    color: #9ca3af;
    background: #090d16;
    padding: 6px 10px;
    border-radius: 4px;
  }

  .prov-item code {
    color: #e5e7eb;
    font-family: 'JetBrains Mono', Consolas, monospace;
  }

  .trace-summary, .proof-details, .action-diff {
    font-size: 12px;
    color: #d1d5db;
    line-height: 1.45;
  }

  /* Proof card specific */
  .proof-card.proof-pass {
    border-left: 3px solid #10b981;
  }

  .proof-status {
    font-size: 11px;
    font-weight: 800;
    font-family: 'JetBrains Mono', Consolas, monospace;
    color: #10b981;
  }

  .proof-assertion {
    font-size: 12px;
    font-weight: 600;
    color: #f9fafb;
    margin: 0;
  }

  .checksum-block {
    font-size: 10px;
    color: #6b7280;
    font-family: 'JetBrains Mono', Consolas, monospace;
  }

  /* Action card specific */
  .action-impact {
    font-size: 14px;
    font-weight: 800;
    color: #10b981;
    font-family: 'JetBrains Mono', Consolas, monospace;
  }

  .action-meta {
    display: flex;
    gap: 16px;
    font-size: 11px;
    color: #9ca3af;
  }

  .action-meta strong {
    color: #e5e7eb;
  }

  .action-status-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
    padding-top: 8px;
    border-top: 1px solid #1f2937;
  }

  .action-badge {
    font-size: 10px;
    font-weight: 700;
    font-family: 'JetBrains Mono', Consolas, monospace;
    padding: 2px 6px;
    border-radius: 4px;
  }

  .status-committed {
    background: #064e3b;
    color: #6ee7b7;
  }

  .status-staged_pending_approval {
    background: #78350f;
    color: #fde68a;
  }

  .status-rejected {
    background: #7f1d1d;
    color: #fca5a5;
  }

  .action-btn-group {
    display: flex;
    gap: 8px;
  }

  .btn-approve {
    background: #059669;
    border: none;
    color: white;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 4px;
    cursor: pointer;
  }

  .btn-reject {
    background: #374151;
    border: none;
    color: #d1d5db;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 4px;
    cursor: pointer;
  }

  .empty-state {
    padding: 32px 0;
    text-align: center;
    color: #6b7280;
    font-size: 13px;
  }
</style>
