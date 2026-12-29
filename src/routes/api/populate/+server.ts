import path from 'node:path';
import fs from 'node:fs';
import type { RequestHandler } from './$types';
import { DataPackExcelPopulator } from '$lib/excel/template-populator';
import { runFullInvestigation } from '$lib/analysis/findings-aggregator';
import { identifySoAVariances } from '$lib/analysis/soa-reconciliation';
import { identifyAssetGaps } from '$lib/analysis/asset-valuation';
import { mapConnectedParties } from '$lib/analysis/connected-parties';
import { screenTUVTransactions } from '$lib/analysis/tuv-screen';
import { screenPensionGaps } from '$lib/analysis/pension-gaps';
import { screenCashControls } from '$lib/analysis/cash-controls';
import { screenBBL } from '$lib/analysis/bbl-review';
import {
  SAMPLE_CASE_METADATA,
  SAMPLE_FILED_ACCOUNTS,
  SAMPLE_STATEMENT_OF_AFFAIRS,
  SAMPLE_FIXED_ASSETS,
  SAMPLE_MONTHLY_FINANCIALS,
  SAMPLE_BANK_TRANSACTIONS,
  SAMPLE_PAYROLL,
  SAMPLE_SHAREHOLDERS,
  SAMPLE_DIRECTORS,
  SAMPLE_BBL,
  SAMPLE_BANK_ACCOUNTS,
  SAMPLE_DEFICIENCY_BRIDGE
} from '$lib/parsers/sample-data';

export const POST: RequestHandler = async ({ request }) => {
  try {
    let payload: any = {};
    try {
      payload = await request.json();
    } catch {
      payload = {};
    }

    const rawData = payload.rawData || {
      metadata: SAMPLE_CASE_METADATA,
      filedAccounts: SAMPLE_FILED_ACCOUNTS,
      statementOfAffairs: SAMPLE_STATEMENT_OF_AFFAIRS,
      trialBalance: [],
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

    const metadata = rawData.metadata || SAMPLE_CASE_METADATA;

    // Find template file
    const templatePath = path.resolve('sip2-investigation-datapack-draft.xlsx');
    if (!fs.existsSync(templatePath)) {
      return new Response(JSON.stringify({ error: 'Master template file not found on server' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const populator = new DataPackExcelPopulator();
    await populator.loadTemplate(templatePath);

    // 1. Populate Cover
    populator.populateCoverSheet(metadata);

    // 2. SoA Reconciliation
    const soaResult = identifySoAVariances(rawData.filedAccounts, rawData.statementOfAffairs);
    populator.populateSoAReconciliation(soaResult.variances);

    // 3. Asset Liability Summary
    const assetGaps = identifyAssetGaps(rawData.fixedAssets);
    populator.populateAssetLiabilitySummary(assetGaps);

    // 4. Connected Parties
    const connected = mapConnectedParties(
      rawData.shareholderRegister,
      rawData.directorRegister,
      {},
      rawData.bankTransactions
    );
    populator.populateConnectedPartyRegister(connected);

    // 5. Financial History & Insolvency Month
    const investigation = runFullInvestigation(rawData);
    populator.populateFinancialHistory(
      rawData.monthlyFinancials,
      investigation.insolvency_window.month_name
    );

    // 6. Preference / TUV Screen
    const tuvFlags = screenTUVTransactions(
      rawData.bankTransactions,
      metadata.appointment_date,
      connected.map((c) => c.name)
    );
    populator.populatePreferenceTUVScreen(tuvFlags);

    // 7. Pensions & Cash Controls
    const pensionGaps = screenPensionGaps(rawData.payroll, rawData.bankTransactions);
    const cashControls = screenCashControls(rawData.bankAccounts);
    populator.populateBankPensionsCash(pensionGaps.gaps, cashControls.controls);

    // 8. BBL Review
    const bblAnalysis = screenBBL(rawData.bbl, rawData.bankTransactions);
    populator.populateBBLReview(bblAnalysis);

    const buffer = await populator.toBuffer();
    const safeRef = (metadata.case_reference || 'case').replace(/[^a-zA-Z0-9_\-]/g, '_');
    const filename = `${safeRef}_sip2_datapack_populated.xlsx`;

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.length.toString()
      }
    });
  } catch (err: any) {
    console.error('Error generating populated XLSX:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
