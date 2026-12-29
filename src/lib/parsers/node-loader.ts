import fs from 'node:fs';
import path from 'node:path';
import { CaseDataLoader, type RawCaseFiles } from './data-loader';
import type { CaseMetadata } from '../types';

export class NodeCaseDataLoader {
  /**
   * Load case data from directory on disk (Node environment)
   */
  public static loadFromDirectory(dataDir: string, metadataPath?: string): RawCaseFiles {
    const dir = path.resolve(dataDir);

    // 1. Case Metadata
    let metadata: CaseMetadata | undefined;
    const metaFile = metadataPath ? path.resolve(metadataPath) : path.join(dir, 'case_metadata.json');
    if (fs.existsSync(metaFile)) {
      try {
        const rawJson = fs.readFileSync(metaFile, 'utf-8');
        metadata = JSON.parse(rawJson);
      } catch (e) {
        console.warn(`Warning: Could not parse metadata file at ${metaFile}:`, e);
      }
    }

    // 2. Read helper for CSVs
    const readCsvFile = (filename: string): string => {
      const p = path.join(dir, filename);
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf-8');
      }
      return '';
    };

    return CaseDataLoader.loadFromRawTexts({
      metadataJson: metadata ? JSON.stringify(metadata) : readCsvFile('case_metadata.json'),
      filedAccountsCsv: readCsvFile('filed_accounts.csv'),
      statementOfAffairsCsv: readCsvFile('statement_of_affairs.csv'),
      trialBalanceCsv: readCsvFile('trial_balance.csv'),
      deficiencyBridgeCsv: readCsvFile('deficiency_bridge.csv'),
      fixedAssetsCsv: readCsvFile('fixed_assets.csv'),
      monthlyFinancialsCsv: readCsvFile('monthly_financials.csv'),
      bankTransactionsCsv: readCsvFile('bank_transactions.csv'),
      payrollCsv: readCsvFile('payroll.csv'),
      shareholderRegisterCsv: readCsvFile('shareholder_register.csv'),
      directorRegisterCsv: readCsvFile('director_register.csv'),
      bblCsv: readCsvFile('bbl.csv'),
      bankAccountsCsv: readCsvFile('bank_accounts.csv')
    });
  }
}
