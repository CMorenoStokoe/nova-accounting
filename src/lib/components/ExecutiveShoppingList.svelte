<script lang="ts">
  import type { FindingItem, FindingPriority } from '$lib/types';

  export let findings: FindingItem[] = [];

  let filterPriority: string = 'ALL';

  $: filteredFindings =
    filterPriority === 'ALL'
      ? findings
      : findings.filter((f) => f.priority.toUpperCase() === filterPriority);

  $: redCount = findings.filter((f) => f.priority === 'Red').length;
  $: greenCount = findings.filter((f) => f.priority === 'Green').length;
  $: amberCount = findings.filter((f) => f.priority === 'Amber').length;
</script>

<div class="shopping-list-container">
  <div class="list-header">
    <div>
      <h3 class="list-title">IP Findings "Shopping List" — Executive Action Items</h3>
      <p class="list-subtitle">
        Discrete recovery opportunities and disciplinary exposure items grounded in SIP 2, IA 1986, and Insolvency Service Guidance.
      </p>
    </div>

    <!-- Filter Buttons -->
    <div class="filter-group">
      <button
        class="filter-btn"
        class:active={filterPriority === 'ALL'}
        on:click={() => (filterPriority = 'ALL')}
      >
        All Findings ({findings.length})
      </button>
      <button
        class="filter-btn btn-red"
        class:active={filterPriority === 'RED'}
        on:click={() => (filterPriority = 'RED')}
      >
        🔴 Risks / Breaches ({redCount})
      </button>
      <button
        class="filter-btn btn-green"
        class:active={filterPriority === 'GREEN'}
        on:click={() => (filterPriority = 'GREEN')}
      >
        🟢 Recoveries ({greenCount})
      </button>
      <button
        class="filter-btn btn-amber"
        class:active={filterPriority === 'AMBER'}
        on:click={() => (filterPriority = 'AMBER')}
      >
        🟡 Watch Items ({amberCount})
      </button>
    </div>
  </div>

  <div class="findings-grid">
    {#each filteredFindings as finding (finding.id)}
      <div class="finding-card priority-{finding.priority.toLowerCase()}">
        <div class="finding-top">
          <div class="finding-badges">
            <span class="badge priority-badge-{finding.priority.toLowerCase()}">
              {#if finding.priority === 'Red'}
                🔴 DISCIPLINARY RISK
              {:else if finding.priority === 'Green'}
                🟢 RECOVERY OPPORTUNITY
              {:else}
                🟡 WATCH / FOLLOW-UP
              {/if}
            </span>
            <span class="badge category-badge">{finding.category}</span>
          </div>
          <div class="value-badge">{finding.value_display}</div>
        </div>

        <h4 class="finding-name">{finding.title}</h4>

        <p class="finding-detail">{finding.detail}</p>

        <div class="finding-footer">
          <div class="statute-box">
            <span class="box-label">STATUTORY BASIS:</span>
            <span class="box-val">{finding.statutory_basis}</span>
          </div>

          <div class="action-box">
            <span class="box-label">REQUIRED IP ACTION &amp; TIMELINE ({finding.timeline}):</span>
            <span class="box-action">{finding.action_required}</span>
          </div>
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .shopping-list-container {
    background: #ffffff;
    border: 1px solid #d9d3c4;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 24px;
  }

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    border-bottom: 1px solid #e8e3d5;
    padding-bottom: 16px;
  }

  .list-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 20px;
    color: #12233b;
    margin-bottom: 4px;
  }

  .list-subtitle {
    font-size: 13.5px;
    color: #5b6b7f;
  }

  .filter-group {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .filter-btn {
    border: 1px solid #d9d3c4;
    background: #f7f5f0;
    color: #1e3352;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    font-family: 'Inter', sans-serif;
  }

  .filter-btn:hover {
    background: #e8e3d5;
  }

  .filter-btn.active {
    background: #12233b;
    color: #ffffff;
    border-color: #12233b;
  }

  .findings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 20px;
  }

  .finding-card {
    background: #faf9f6;
    border: 1px solid #e2ddd3;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
  }

  .priority-red {
    border-left: 5px solid #c62828;
    background: #fffafa;
  }

  .priority-green {
    border-left: 5px solid #2e7d32;
    background: #f9fdfa;
  }

  .priority-amber {
    border-left: 5px solid #f57f17;
    background: #fdfbf7;
  }

  .finding-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
  }

  .finding-badges {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .badge {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .priority-badge-red {
    background: #ffebee;
    color: #c62828;
  }

  .priority-badge-green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  .priority-badge-amber {
    background: #fff8e1;
    color: #e65100;
  }

  .category-badge {
    background: #eef2f7;
    color: #3b506d;
  }

  .value-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 700;
    color: #12233b;
    background: #ece8dc;
    padding: 3px 10px;
    border-radius: 4px;
    white-space: nowrap;
  }

  .finding-name {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 17px;
    font-weight: 600;
    color: #12233b;
    margin-bottom: 8px;
    line-height: 1.3;
  }

  .finding-detail {
    font-size: 13px;
    color: #3b4b5e;
    line-height: 1.5;
    margin-bottom: 14px;
  }

  .finding-footer {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: rgba(255, 255, 255, 0.7);
    padding: 10px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.05);
  }

  .statute-box,
  .action-box {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .box-label {
    font-size: 10px;
    font-weight: 700;
    color: #7b8b9e;
    letter-spacing: 0.06em;
    font-family: 'JetBrains Mono', monospace;
  }

  .box-val {
    font-size: 12px;
    color: #12233b;
    font-weight: 500;
  }

  .box-action {
    font-size: 12.5px;
    color: #8a3b14;
    font-weight: 600;
  }
</style>
