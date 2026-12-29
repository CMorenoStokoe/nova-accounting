/**
 * Agent-Computer Interface (ACI) for Ledger Access & MCP Tool Calling
 *
 * Enforces strict context boundaries, attaches cryptographic data provenance
 * (SHA-256 checksums, raw row counts, schema signatures), and provides
 * real SQLite and filesystem query tools against local reference case data.
 */

import crypto from 'node:crypto';
import type {
  DateRangeQuery,
  EntitySearchQuery,
  LedgerChunkResponse,
  LedgerSchemaSummary,
  DataProvenanceRecord
} from './types';
import type { RawCaseFiles } from '../types';
import { CaseDatabase, type SqlQueryResult, type FileReadResult } from './case-database';

export const MAX_PAGE_SIZE = 50;

export type LedgerDatasetKey =
  | 'bankTransactions'
  | 'filedAccounts'
  | 'statementOfAffairs'
  | 'fixedAssets'
  | 'monthlyFinancials'
  | 'payroll'
  | 'shareholderRegister'
  | 'directorRegister'
  | 'bankAccounts'
  | 'commercialDebtors'
  | 'trialBalance';

const DATASET_FILE_MAP: Record<LedgerDatasetKey, string> = {
  bankTransactions: 'bank_transactions.csv',
  filedAccounts: 'filed_accounts.csv',
  statementOfAffairs: 'statement_of_affairs.csv',
  fixedAssets: 'fixed_assets.csv',
  monthlyFinancials: 'monthly_financials.csv',
  payroll: 'payroll.csv',
  shareholderRegister: 'shareholder_register.csv',
  directorRegister: 'director_register.csv',
  bankAccounts: 'bank_accounts.csv',
  commercialDebtors: 'commercial_debtors.csv',
  trialBalance: 'trial_balance.csv'
};

export class LedgerACI {
  private data: RawCaseFiles;
  private database: CaseDatabase;

  constructor(data: RawCaseFiles, database?: CaseDatabase) {
    this.data = data;
    this.database = database || new CaseDatabase('case_data');
  }

  public get_database(): CaseDatabase {
    return this.database;
  }

  private computeSha256(content: string | Buffer): string {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  private computeSchemaSignature(columns: string[]): string {
    return this.computeSha256(columns.sort().join('|'));
  }

  /**
   * MCP Tool: Executes raw SQL against the live local SQLite database.
   * Returns rows, execution timing, and cryptographic provenance.
   */
  public query_sqlite<T = Record<string, unknown>>(sql: string, params: unknown[] = []): SqlQueryResult<T> {
    return this.database.querySql<T>(sql, params);
  }

  /**
   * MCP Tool: Reads a file directly from local case_data/ on disk.
   * Returns data, file SHA-256 checksum, row count, and timing.
   */
  public read_case_file<T = unknown>(relativePath: string): FileReadResult<T> {
    return this.database.readCaseFile<T>(relativePath);
  }

  /**
   * MCP Tool: Reads a paginated chunk of a ledger dataset. Strictly enforces a 50-row maximum.
   * Attaches cryptographic provenance (SHA-256, row count, schema signature).
   */
  public read_ledger_chunk<T = Record<string, unknown>>(
    datasetName: LedgerDatasetKey,
    page = 1,
    pageSize = MAX_PAGE_SIZE
  ): LedgerChunkResponse<T> {
    const records = this.getDatasetArray(datasetName) as T[];
    const safePageSize = Math.min(Math.max(1, pageSize), MAX_PAGE_SIZE);
    const safePage = Math.max(1, page);

    const totalRows = records.length;
    const totalPages = Math.ceil(totalRows / safePageSize) || 1;
    const startIndex = (safePage - 1) * safePageSize;
    const rows = records.slice(startIndex, startIndex + safePageSize);
    const hasMore = safePage < totalPages;

    const schemaColumns = records.length > 0 ? Object.keys(records[0] as Record<string, unknown>) : [];

    const fileName = DATASET_FILE_MAP[datasetName] || `${datasetName}.csv`;
    const fileRes = this.database.readCaseFile(fileName);

    const provenance: DataProvenanceRecord = {
      sourcePath: `case_data/${fileName}`,
      rawRowCount: fileRes.rowCount,
      schemaSignature: fileRes.provenance.schemaSignature,
      dataSha256: fileRes.provenance.dataSha256,
      timestamp: new Date().toISOString()
    };

    return {
      datasetName,
      page: safePage,
      pageSize: safePageSize,
      totalRows,
      totalPages,
      hasMore,
      rows,
      schemaColumns,
      provenance
    };
  }

  /**
   * Granular search tool: Queries records within a specific date range.
   * Returns paginated results strictly capped at 50 rows per request.
   */
  public query_ledger_by_date_range<T = Record<string, unknown>>(
    datasetName: LedgerDatasetKey,
    query: DateRangeQuery
  ): LedgerChunkResponse<T> {
    const records = this.getDatasetArray(datasetName) as Record<string, unknown>[];
    const safePageSize = Math.min(Math.max(1, query.pageSize || MAX_PAGE_SIZE), MAX_PAGE_SIZE);
    const safePage = Math.max(1, query.page || 1);

    const startTs = new Date(query.startDate).getTime();
    const endTs = new Date(query.endDate).getTime();

    const filtered = records.filter((r) => {
      const dateVal = r.txn_date || r.date || r.drawdown_date || r.year;
      if (!dateVal) return false;
      const t = new Date(String(dateVal)).getTime();
      return !isNaN(t) && t >= startTs && t <= endTs;
    }) as T[];

    const totalRows = filtered.length;
    const totalPages = Math.ceil(totalRows / safePageSize) || 1;
    const startIndex = (safePage - 1) * safePageSize;
    const rows = filtered.slice(startIndex, startIndex + safePageSize);

    const schemaColumns = records.length > 0 ? Object.keys(records[0]) : [];

    const fileName = DATASET_FILE_MAP[datasetName] || `${datasetName}.csv`;
    const fileRes = this.database.readCaseFile(fileName);

    const provenance: DataProvenanceRecord = {
      sourcePath: `case_data/${fileName}`,
      rawRowCount: fileRes.rowCount,
      schemaSignature: fileRes.provenance.schemaSignature,
      dataSha256: fileRes.provenance.dataSha256,
      timestamp: new Date().toISOString()
    };

    return {
      datasetName,
      page: safePage,
      pageSize: safePageSize,
      totalRows,
      totalPages,
      hasMore: safePage < totalPages,
      rows,
      schemaColumns,
      provenance
    };
  }

  /**
   * Granular search tool: Actively searches transactions by counterparty or narrative.
   * Returns paginated results strictly capped at 50 rows per request.
   */
  public search_transactions_by_entity<T = Record<string, unknown>>(
    query: EntitySearchQuery
  ): LedgerChunkResponse<T> {
    const transactions = (this.data.bankTransactions || []) as unknown as Record<string, unknown>[];
    const safePageSize = Math.min(Math.max(1, query.pageSize || MAX_PAGE_SIZE), MAX_PAGE_SIZE);
    const safePage = Math.max(1, query.page || 1);

    const term = query.caseSensitive ? query.entityQuery : query.entityQuery.toLowerCase();

    const filtered = transactions.filter((t) => {
      const counterparty = String(t.counterparty || '');
      const description = String(t.description || '');
      const ref = String(t.reference || '');

      const searchSpace = query.caseSensitive
        ? `${counterparty} ${description} ${ref}`
        : `${counterparty} ${description} ${ref}`.toLowerCase();

      return searchSpace.includes(term);
    }) as T[];

    const totalRows = filtered.length;
    const totalPages = Math.ceil(totalRows / safePageSize) || 1;
    const startIndex = (safePage - 1) * safePageSize;
    const rows = filtered.slice(startIndex, startIndex + safePageSize);

    const schemaColumns = transactions.length > 0 ? Object.keys(transactions[0]) : [];

    const fileRes = this.database.readCaseFile('bank_transactions.csv');
    const provenance: DataProvenanceRecord = {
      sourcePath: 'case_data/bank_transactions.csv',
      rawRowCount: fileRes.rowCount,
      schemaSignature: fileRes.provenance.schemaSignature,
      dataSha256: fileRes.provenance.dataSha256,
      timestamp: new Date().toISOString()
    };

    return {
      datasetName: 'bankTransactions',
      page: safePage,
      pageSize: safePageSize,
      totalRows,
      totalPages,
      hasMore: safePage < totalPages,
      rows,
      schemaColumns,
      provenance
    };
  }

  /**
   * Explores topological schema and statistics of a ledger without dumping rows into context.
   */
  public get_ledger_schema_summary(datasetName: LedgerDatasetKey): LedgerSchemaSummary {
    const records = this.getDatasetArray(datasetName) as Record<string, unknown>[];
    const totalRecords = records.length;
    const columns: Array<{ name: string; type: string }> = [];

    if (records.length > 0) {
      for (const [key, val] of Object.entries(records[0])) {
        columns.push({ name: key, type: typeof val });
      }
    }

    let earliest = '';
    let latest = '';
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let hasAmount = false;

    for (const r of records) {
      const dateVal = r.txn_date || r.date || r.drawdown_date || r.year;
      if (dateVal) {
        const dStr = String(dateVal);
        if (!earliest || dStr < earliest) earliest = dStr;
        if (!latest || dStr > latest) latest = dStr;
      }

      const amountVal = r.amount || r.debit || r.credit || r.net_book_value || r.market_value;
      if (typeof amountVal === 'number') {
        hasAmount = true;
        if (amountVal < min) min = amountVal;
        if (amountVal > max) max = amountVal;
        sum += amountVal;
      }
    }

    return {
      datasetName,
      totalRecords,
      columns,
      dateRange: earliest && latest ? { earliest, latest } : undefined,
      monetaryBounds: hasAmount ? { min, max, sum: Number(sum.toFixed(2)) } : undefined
    };
  }

  private getDatasetArray(key: LedgerDatasetKey): unknown[] {
    switch (key) {
      case 'bankTransactions': return this.data.bankTransactions || [];
      case 'filedAccounts': return this.data.filedAccounts || [];
      case 'statementOfAffairs': return this.data.statementOfAffairs || [];
      case 'fixedAssets': return this.data.fixedAssets || [];
      case 'monthlyFinancials': return this.data.monthlyFinancials || [];
      case 'payroll': return this.data.payroll || [];
      case 'shareholderRegister': return this.data.shareholderRegister || [];
      case 'directorRegister': return this.data.directorRegister || [];
      case 'bankAccounts': return this.data.bankAccounts || [];
      case 'trialBalance': return this.data.trialBalance || [];
      default: return [];
    }
  }
}
