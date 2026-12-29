import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CaseMetadata,
  SoAVarianceResult,
  AssetGapResult,
  ConnectedPartyResult,
  MonthlyFinancialLine,
  TUVFlagResult,
  PensionGapResult,
  CashControlResult,
  BBLAnalysisResult
} from '../types';

export class DataPackExcelPopulator {
  private workbook: ExcelJS.Workbook;
  public errors: string[] = [];

  constructor() {
    this.workbook = new ExcelJS.Workbook();
  }

  /**
   * Load template from file path (Node) or Buffer / ArrayBuffer (Browser)
   */
  public async loadTemplate(source: string | Buffer | ArrayBuffer): Promise<void> {
    if (typeof source === 'string') {
      const resolved = path.resolve(source);
      if (!fs.existsSync(resolved)) {
        throw new Error(`Template XLSX file not found at: ${resolved}`);
      }
      await this.workbook.xlsx.readFile(resolved);
    } else if (Buffer.isBuffer(source)) {
      await this.workbook.xlsx.load(source as any);
    } else {
      await this.workbook.xlsx.load(Buffer.from(source) as any);
    }
  }

  /**
   * Safe cell value assignment respecting merged cell boundaries
   */
  private setCellValue(
    worksheet: ExcelJS.Worksheet,
    row: number,
    col: number,
    value: ExcelJS.CellValue
  ): void {
    try {
      const cell = worksheet.getCell(row, col);
      // In ExcelJS, if a cell is part of a merge range, cell.master points to top-left
      if (cell.isMerged && cell.master) {
        cell.master.value = value;
      } else {
        cell.value = value;
      }
    } catch (err: any) {
      this.errors.push(`Error setting cell R${row}C${col} on sheet '${worksheet.name}': ${err.message}`);
    }
  }

  public populateCoverSheet(metadata: CaseMetadata): void {
    const ws = this.workbook.getWorksheet('Cover & Instructions');
    if (!ws) {
      this.errors.push("Sheet 'Cover & Instructions' not found");
      return;
    }

    this.setCellValue(ws, 5, 3, metadata.case_reference);
    this.setCellValue(ws, 6, 3, metadata.company_name);
    this.setCellValue(ws, 7, 3, metadata.office_holder_name);
    this.setCellValue(ws, 8, 3, metadata.appointment_type);
    this.setCellValue(ws, 9, 3, metadata.appointment_date);
    this.setCellValue(ws, 11, 3, 'Nova Accounting SvelteKit Auto-Populator');
    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    this.setCellValue(ws, 12, 3, formattedDate);
  }

  public populateSoAReconciliation(variances: SoAVarianceResult[]): void {
    const ws = this.workbook.getWorksheet('SoA Reconciliation');
    if (!ws) {
      this.errors.push("Sheet 'SoA Reconciliation' not found");
      return;
    }

    let r = 4;
    for (const v of variances.slice(0, 11)) {
      this.setCellValue(ws, r, 2, v.filed_amount);
      this.setCellValue(ws, r, 3, v.soa_amount);
      this.setCellValue(ws, r, 6, 'Variance analysed');
      r++;
    }
  }

  public populateAssetLiabilitySummary(gaps: AssetGapResult[]): void {
    const ws = this.workbook.getWorksheet('Asset Liability Summary');
    if (!ws) {
      this.errors.push("Sheet 'Asset Liability Summary' not found");
      return;
    }

    let r = 4;
    for (const gap of gaps.slice(0, 8)) {
      this.setCellValue(ws, r, 1, gap.asset);
      this.setCellValue(ws, r, 3, gap.nbv);
      this.setCellValue(ws, r, 4, gap.market_value);
      this.setCellValue(ws, r, 7, 'Independent valuation');
      r++;
    }
  }

  public populateConnectedPartyRegister(connected: ConnectedPartyResult[]): void {
    const ws = this.workbook.getWorksheet('Connected Party Register');
    if (!ws) {
      this.errors.push("Sheet 'Connected Party Register' not found");
      return;
    }

    let r = 4;
    for (const cp of connected.slice(0, 6)) {
      this.setCellValue(ws, r, 1, cp.name);
      this.setCellValue(ws, r, 2, cp.role);
      this.setCellValue(ws, r, 3, cp.shareholding_pct);
      this.setCellValue(ws, r, 5, cp.s435_connected);
      r++;
    }
  }

  public populateFinancialHistory(
    monthlyData: MonthlyFinancialLine[],
    insolvencyMonth: string
  ): void {
    const ws = this.workbook.getWorksheet('Financial History Timeline');
    if (!ws) {
      this.errors.push("Sheet 'Financial History Timeline' not found");
      return;
    }

    let r = 4;
    for (const m of monthlyData.slice(0, 12)) {
      this.setCellValue(ws, r, 1, m.month);
      this.setCellValue(ws, r, 2, m.turnover);
      this.setCellValue(ws, r, 3, m.net_pl);
      this.setCellValue(ws, r, 4, m.net_assets_liabilities);
      this.setCellValue(ws, r, 5, m.cash_balance);
      r++;
    }

    // Insolvency identified field in rows 18-21
    if (insolvencyMonth) {
      for (let row = 18; row <= 22; row++) {
        const cell = ws.getCell(row, 2);
        if (!cell.isMerged || cell.master === cell) {
          this.setCellValue(ws, row, 2, insolvencyMonth);
          break;
        }
      }
    }
  }

  public populatePreferenceTUVScreen(tuvFlags: TUVFlagResult[]): void {
    const ws = this.workbook.getWorksheet('Preference TUV Screen');
    if (!ws) {
      this.errors.push("Sheet 'Preference TUV Screen' not found");
      return;
    }

    let r = 4;
    for (const t of tuvFlags.slice(0, 10)) {
      this.setCellValue(ws, r, 1, t.txn_date);
      this.setCellValue(ws, r, 2, t.counterparty);
      this.setCellValue(ws, r, 3, t.connected);
      this.setCellValue(ws, r, 4, t.days_pre_appt);
      this.setCellValue(ws, r, 6, t.value_given);
      this.setCellValue(ws, r, 7, t.consideration_received);
      this.setCellValue(ws, r, 9, 'N');
      r++;
    }
  }

  public populateBankPensionsCash(
    pensionGaps: PensionGapResult[],
    cashControls: CashControlResult[]
  ): void {
    const ws = this.workbook.getWorksheet('Bank Pensions Cash');
    if (!ws) {
      this.errors.push("Sheet 'Bank Pensions Cash' not found");
      return;
    }

    let r = 5;
    for (const g of pensionGaps.slice(0, 12)) {
      this.setCellValue(ws, r, 1, g.month);
      this.setCellValue(ws, r, 2, g.deduction);
      this.setCellValue(ws, r, 3, g.traced);
      r++;
    }

    r = 21;
    for (const c of cashControls.slice(0, 5)) {
      this.setCellValue(ws, r, 1, c.account_name);
      this.setCellValue(ws, r, 2, c.account_type);
      this.setCellValue(ws, r, 3, c.active_post_appt);
      this.setCellValue(ws, r, 4, 0);
      this.setCellValue(ws, r, 5, c.interest_bearing);
      this.setCellValue(ws, r, 6, c.swept_48hrs);
      r++;
    }
  }

  public populateBBLReview(bbl?: BBLAnalysisResult | null): void {
    if (!bbl) return;
    const ws = this.workbook.getWorksheet('Bounce Back Loan Review');
    if (!ws) {
      this.errors.push("Sheet 'Bounce Back Loan Review' not found");
      return;
    }

    this.setCellValue(ws, 4, 1, bbl.lender);
    this.setCellValue(ws, 4, 2, bbl.drawdown_date);
    this.setCellValue(ws, 4, 3, bbl.amount);
    this.setCellValue(ws, 4, 4, bbl.declared_use);
    this.setCellValue(ws, 4, 5, bbl.actual_use);
    this.setCellValue(ws, 4, 6, bbl.consistent);
    this.setCellValue(ws, 4, 7, bbl.repayment_status);
  }

  public async saveToFile(outputPath: string): Promise<void> {
    const resolved = path.resolve(outputPath);
    const dir = path.dirname(resolved);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    await this.workbook.xlsx.writeFile(resolved);
  }

  public async toBuffer(): Promise<Buffer> {
    const buffer = await this.workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
