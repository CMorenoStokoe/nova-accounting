<script lang="ts">
  import { CaseDataLoader } from '$lib/parsers/data-loader';
  import { CaseDataValidator } from '$lib/validators';
  import type { RawCaseFiles } from '$lib/parsers/data-loader';

  export let isOpen = false;
  export let onClose: () => void = () => {};
  export let onApplyData: (data: RawCaseFiles) => void = () => {};
  export let onLoadSample: () => void = () => {};

  let fileMap: Record<string, string> = {};
  let uploadedFileNames: string[] = [];
  let validationErrors: string[] = [];
  let validationWarnings: string[] = [];
  let isDragging = false;

  async function handleFileSelect(files: FileList | null) {
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const text = await file.text();
      fileMap[file.name.toLowerCase()] = text;
      if (!uploadedFileNames.includes(file.name)) {
        uploadedFileNames = [...uploadedFileNames, file.name];
      }
    }

    validateUploaded();
  }

  function validateUploaded() {
    validationErrors = [];
    validationWarnings = [];

    const metaText = fileMap['case_metadata.json'];
    const validator = new CaseDataValidator();

    if (metaText) {
      try {
        const meta = JSON.parse(metaText);
        validator.validateMetadata(meta);
      } catch {
        validationErrors.push('case_metadata.json is not valid JSON.');
      }
    } else {
      validationErrors.push('case_metadata.json is required but not uploaded yet.');
    }

    validator.validateFilesPresence(uploadedFileNames);
    const report = validator.getReport();

    validationErrors = [...validationErrors, ...report.errors.map((e) => `${e.field}: ${e.message}`)];
    validationWarnings = report.warnings.map((w) => `${w.field}: ${w.message}`);
  }

  function applyData() {
    const rawData = CaseDataLoader.loadFromRawTexts({
      metadataJson: fileMap['case_metadata.json'],
      filedAccountsCsv: fileMap['filed_accounts.csv'],
      statementOfAffairsCsv: fileMap['statement_of_affairs.csv'],
      trialBalanceCsv: fileMap['trial_balance.csv'],
      deficiencyBridgeCsv: fileMap['deficiency_bridge.csv'],
      fixedAssetsCsv: fileMap['fixed_assets.csv'],
      monthlyFinancialsCsv: fileMap['monthly_financials.csv'],
      bankTransactionsCsv: fileMap['bank_transactions.csv'],
      payrollCsv: fileMap['payroll.csv'],
      shareholderRegisterCsv: fileMap['shareholder_register.csv'],
      directorRegisterCsv: fileMap['director_register.csv'],
      bblCsv: fileMap['bbl.csv'],
      bankAccountsCsv: fileMap['bank_accounts.csv']
    });

    onApplyData(rawData);
    onClose();
  }
</script>

{#if isOpen}
  <div
    class="modal-backdrop"
    role="presentation"
    on:click={onClose}
    on:keydown={(e) => e.key === 'Escape' && onClose()}
  >
    <div
      class="modal-content"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      on:click|stopPropagation
      on:keydown|stopPropagation
    >
      <div class="modal-header">
        <h3 class="modal-title">Upload Case Data Files (CSV / JSON)</h3>
        <button class="close-btn" on:click={onClose}>&times;</button>
      </div>

      <div class="modal-body">
        <p class="modal-desc">
          Upload any of the 13 standardised raw data files specified in RAW_DATA_FORMAT.md.
          Missing files are gracefully tolerated and will result in warnings rather than errors.
        </p>

        <!-- Dropzone -->
        <label
          class="dropzone"
          class:dragging={isDragging}
          on:dragover|preventDefault={() => (isDragging = true)}
          on:dragleave={() => (isDragging = false)}
          on:drop|preventDefault={(e) => {
            isDragging = false;
            handleFileSelect(e.dataTransfer?.files || null);
          }}
        >
          <input
            type="file"
            multiple
            accept=".csv,.json"
            class="file-input"
            on:change={(e) => handleFileSelect(e.currentTarget.files)}
          />
          <div class="drop-icon">📁</div>
          <div class="drop-title">Drag &amp; Drop CSV / JSON Files Here</div>
          <div class="drop-sub">or click to browse from your computer</div>
        </label>

        <!-- Uploaded files status -->
        {#if uploadedFileNames.length > 0}
          <div class="files-list">
            <span class="list-label">Uploaded Files ({uploadedFileNames.length}):</span>
            <div class="chips">
              {#each uploadedFileNames as name}
                <span class="chip">{name}</span>
              {/each}
            </div>
          </div>
        {/if}

        <!-- Validation Results -->
        {#if validationErrors.length > 0}
          <div class="box box-errors">
            <strong>Validation Errors ({validationErrors.length}):</strong>
            <ul>
              {#each validationErrors as err}
                <li>{err}</li>
              {/each}
            </ul>
          </div>
        {/if}

        {#if validationWarnings.length > 0}
          <div class="box box-warnings">
            <strong>Validation Warnings ({validationWarnings.length}):</strong>
            <ul>
              {#each validationWarnings as warn}
                <li>{warn}</li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" on:click={() => { onLoadSample(); onClose(); }}>
          Load Built-In Sample Case
        </button>
        <div class="right-actions">
          <button class="btn btn-secondary" on:click={onClose}>Cancel</button>
          <button
            class="btn btn-primary"
            disabled={uploadedFileNames.length === 0 || validationErrors.length > 0}
            on:click={applyData}
          >
            Apply Uploaded Case Data
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(18, 35, 59, 0.6);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .modal-content {
    background: #ffffff;
    border-radius: 8px;
    max-width: 680px;
    width: 100%;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    max-height: 90vh;
    border: 1px solid #d9d3c4;
  }

  .modal-header {
    padding: 18px 24px;
    border-bottom: 1px solid #e8e3d5;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .modal-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 19px;
    color: #12233b;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #8a96a6;
  }

  .close-btn:hover {
    color: #12233b;
  }

  .modal-body {
    padding: 24px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .modal-desc {
    font-size: 13.5px;
    color: #5b6b7f;
    line-height: 1.5;
  }

  .dropzone {
    border: 2px dashed #c9a75b;
    border-radius: 8px;
    padding: 32px 20px;
    text-align: center;
    background: #fdfcf9;
    cursor: pointer;
    transition: all 0.2s ease;
    display: block;
  }

  .dropzone:hover,
  .dropzone.dragging {
    background: #f7f3e8;
    border-color: #a9822c;
  }

  .file-input {
    display: none;
  }

  .drop-icon {
    font-size: 32px;
    margin-bottom: 8px;
  }

  .drop-title {
    font-size: 15px;
    font-weight: 600;
    color: #12233b;
    margin-bottom: 4px;
  }

  .drop-sub {
    font-size: 12.5px;
    color: #8a96a6;
  }

  .files-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .list-label {
    font-size: 12px;
    font-weight: 600;
    color: #5b6b7f;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    background: #eef2f7;
    color: #1e3352;
    padding: 4px 10px;
    border-radius: 14px;
    font-size: 12px;
    font-family: 'JetBrains Mono', monospace;
  }

  .box {
    padding: 12px 16px;
    border-radius: 6px;
    font-size: 12.5px;
    line-height: 1.4;
  }

  .box ul {
    margin: 6px 0 0 16px;
  }

  .box-errors {
    background: #ffebee;
    border: 1px solid #ffcdd2;
    color: #c62828;
  }

  .box-warnings {
    background: #fff8e1;
    border: 1px solid #ffe082;
    color: #e65100;
  }

  .modal-footer {
    padding: 16px 24px;
    border-top: 1px solid #e8e3d5;
    background: #faf8f5;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 0 0 8px 8px;
  }

  .right-actions {
    display: flex;
    gap: 10px;
  }

  .btn {
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
  }

  .btn-primary {
    background: #a9822c;
    color: #12233b;
  }

  .btn-primary:hover:not(:disabled) {
    background: #c9a75b;
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-secondary {
    background: #ffffff;
    color: #12233b;
    border: 1px solid #d9d3c4;
  }

  .btn-secondary:hover {
    background: #f7f5f0;
  }
</style>
