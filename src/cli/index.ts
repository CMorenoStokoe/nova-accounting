#!/usr/bin/env node
import path from 'node:path';
import fs from 'node:fs';
import { NodeCaseDataLoader } from '../lib/parsers/node-loader';
import { CaseDataValidator } from '../lib/validators';
import { runFullInvestigation } from '../lib/analysis/findings-aggregator';
import { DataPackExcelPopulator } from '../lib/excel/template-populator';

function printUsage(): void {
  console.log(`
Nova Accounting — SIP 2 Investigation Data Pack Auto-Populator (TypeScript / Node)
==================================================================================

Usage:
  npx tsx src/cli/index.ts --template <path.xlsx> --data <data_dir> --output <out.xlsx>

Options:
  --template       Path to the Excel template file (e.g. sip2-investigation-datapack-draft.xlsx)
  --data           Path to directory containing case CSV and JSON files
  --metadata       Path to case metadata JSON file (optional; defaults to <data>/case_metadata.json)
  --output         Path to write populated XLSX file
  --validate-only  Validate input files without generating output
  --help           Show this help message
`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    printUsage();
    process.exit(0);
  }

  const getArg = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    if (idx !== -1 && idx + 1 < args.length) {
      return args[idx + 1];
    }
    return undefined;
  };

  const templatePath = getArg('--template');
  const dataDir = getArg('--data');
  const metadataPath = getArg('--metadata');
  const outputPath = getArg('--output');
  const validateOnly = args.includes('--validate-only');

  if (!dataDir) {
    console.error('ERROR: --data directory argument is required.');
    process.exit(1);
  }

  if (!validateOnly && (!templatePath || !outputPath)) {
    console.error('ERROR: Both --template and --output are required when not using --validate-only.');
    process.exit(1);
  }

  console.log(`\n============================================================`);
  console.log(`Nova Accounting: SIP 2 Investigation Suite (Node/TypeScript)`);
  console.log(`============================================================\n`);

  console.log(`Loading case data from: ${path.resolve(dataDir)}`);
  const rawData = NodeCaseDataLoader.loadFromDirectory(dataDir, metadataPath);

  // 1. Validate
  const validator = new CaseDataValidator();
  if (rawData.metadata) {
    validator.validateMetadata(rawData.metadata);
  } else {
    console.error('ERROR: case_metadata.json not found in data directory.');
    process.exit(1);
  }

  // Check files presence
  const dirFiles = fs.existsSync(dataDir) ? fs.readdirSync(dataDir) : [];
  validator.validateFilesPresence(dirFiles);

  const report = validator.getReport();
  if (report.warnings.length > 0) {
    console.log(`\nValidation WARNINGS (${report.warnings.length}):`);
    for (const w of report.warnings) {
      console.log(`  ⚠ [${w.field}] ${w.message}`);
    }
  }

  if (!report.valid) {
    console.error(`\nValidation ERRORS (${report.errors.length}):`);
    for (const e of report.errors) {
      console.error(`  ✗ [${e.field}] ${e.message}`);
    }
    process.exit(1);
  }

  console.log(`✓ Validation passed successfully.`);

  if (validateOnly) {
    console.log(`\n--validate-only flag passed. Terminating successfully.`);
    process.exit(0);
  }

  // 2. Perform modular investigation analyses
  console.log(`\nExecuting investigation analyses for ${rawData.metadata.case_reference} (${rawData.metadata.company_name})...`);
  const investigation = runFullInvestigation(rawData);

  console.log(`  • SoA Variances Flagged:       ${investigation.metrics.soa_variances_count}`);
  console.log(`  • Asset Valuation Gaps:        ${investigation.metrics.asset_gaps_count}`);
  console.log(`  • Connected Parties Mapped:    ${investigation.metrics.connected_parties_count}`);
  if (investigation.insolvency_window.month_name) {
    console.log(`  • Insolvency Window Identified: Month ${investigation.insolvency_window.month_name} (${investigation.insolvency_window.trading_on_months} months trading-on)`);
  }
  console.log(`  • TUV / Preference Flags:      ${investigation.metrics.tuv_flags_count}`);
  console.log(`  • Pension Contribution Gaps:   ${investigation.metrics.pension_gaps_count} month(s)`);
  console.log(`  • Cash Control Breaches (SIP11): ${investigation.metrics.cash_control_breaches_count}`);
  console.log(`  • BBL Misuse Indicator:        ${investigation.metrics.bbl_misuse_flag ? 'FLAGGED' : 'CLEAR'}`);
  console.log(`  • Total Recoveries Identified: £${investigation.total_recoveries_identified.toLocaleString()}`);
  console.log(`  • Total Compliance Exposure:   £${investigation.total_compliance_risks_exposure.toLocaleString()}`);

  // 3. Populate template
  console.log(`\nPopulating master spreadsheet template: ${templatePath}...`);
  const populator = new DataPackExcelPopulator();
  await populator.loadTemplate(templatePath!);

  populator.populateCoverSheet(rawData.metadata);

  const { identifySoAVariances } = await import('../lib/analysis/soa-reconciliation');
  const soaResult = identifySoAVariances(rawData.filedAccounts, rawData.statementOfAffairs);
  populator.populateSoAReconciliation(soaResult.variances);

  const { identifyAssetGaps } = await import('../lib/analysis/asset-valuation');
  const assetGaps = identifyAssetGaps(rawData.fixedAssets);
  populator.populateAssetLiabilitySummary(assetGaps);

  const { mapConnectedParties } = await import('../lib/analysis/connected-parties');
  const connected = mapConnectedParties(rawData.shareholderRegister, rawData.directorRegister, {}, rawData.bankTransactions);
  populator.populateConnectedPartyRegister(connected);

  populator.populateFinancialHistory(rawData.monthlyFinancials, investigation.insolvency_window.month_name);

  const { screenTUVTransactions } = await import('../lib/analysis/tuv-screen');
  const tuvFlags = screenTUVTransactions(rawData.bankTransactions, rawData.metadata.appointment_date, connected.map((c) => c.name));
  populator.populatePreferenceTUVScreen(tuvFlags);

  const { screenPensionGaps } = await import('../lib/analysis/pension-gaps');
  const { screenCashControls } = await import('../lib/analysis/cash-controls');
  const pensionGaps = screenPensionGaps(rawData.payroll, rawData.bankTransactions);
  const cashControls = screenCashControls(rawData.bankAccounts);
  populator.populateBankPensionsCash(pensionGaps.gaps, cashControls.controls);

  const { screenBBL } = await import('../lib/analysis/bbl-review');
  const bblAnalysis = screenBBL(rawData.bbl, rawData.bankTransactions);
  populator.populateBBLReview(bblAnalysis);

  console.log(`Saving populated workbook to: ${outputPath}...`);
  await populator.saveToFile(outputPath!);

  console.log(`\n✓ SUCCESS: Populated SIP 2 data pack successfully generated at:`);
  console.log(`  ${path.resolve(outputPath!)}\n`);
}

main().catch((err) => {
  console.error('\nFATAL ERROR during processing:');
  console.error(err);
  process.exit(1);
});
