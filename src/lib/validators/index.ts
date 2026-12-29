import type { CaseMetadata, ValidationError } from '../types';

export interface ValidationReport {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export class CaseDataValidator {
  private errors: ValidationError[] = [];
  private warnings: ValidationError[] = [];

  public validateDate(dateStr: string, field = 'date', file?: string, row?: number): boolean {
    if (!dateStr || !dateStr.trim()) return false;
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr.trim())) {
      this.errors.push({
        field,
        message: `Invalid date format: '${dateStr}' (expected YYYY-MM-DD)`,
        severity: 'error',
        file,
        row
      });
      return false;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      this.errors.push({
        field,
        message: `Invalid calendar date: '${dateStr}'`,
        severity: 'error',
        file,
        row
      });
      return false;
    }
    return true;
  }

  public validateNumeric(
    val: unknown,
    field: string,
    file?: string,
    row?: number,
    required = false
  ): boolean {
    if (val === null || val === undefined || val === '') {
      if (required) {
        this.errors.push({
          field,
          message: `Field '${field}' is required and must be numeric`,
          severity: 'error',
          file,
          row
        });
        return false;
      }
      return true;
    }

    if (typeof val === 'number') {
      if (isNaN(val)) {
        this.errors.push({
          field,
          message: `Non-numeric value in '${field}': NaN`,
          severity: 'error',
          file,
          row
        });
        return false;
      }
      return true;
    }

    const cleanStr = String(val).replace(/[£$€,\s\(\)]/g, '');
    const num = parseFloat(cleanStr);
    if (isNaN(num)) {
      this.errors.push({
        field,
        message: `Non-numeric value in '${field}': '${val}'`,
        severity: 'error',
        file,
        row
      });
      return false;
    }
    return true;
  }

  public validateMetadata(metadata: Partial<CaseMetadata>): boolean {
    if (!metadata.case_reference || !metadata.case_reference.trim()) {
      this.errors.push({
        field: 'case_reference',
        message: 'case_reference is required in case_metadata.json',
        severity: 'error',
        file: 'case_metadata.json'
      });
    }

    if (!metadata.appointment_date || !metadata.appointment_date.trim()) {
      this.errors.push({
        field: 'appointment_date',
        message: 'appointment_date is required in case_metadata.json',
        severity: 'error',
        file: 'case_metadata.json'
      });
    } else {
      this.validateDate(metadata.appointment_date, 'appointment_date', 'case_metadata.json');
    }

    if (!metadata.company_name || !metadata.company_name.trim()) {
      this.warnings.push({
        field: 'company_name',
        message: 'company_name is blank or omitted',
        severity: 'warning',
        file: 'case_metadata.json'
      });
    }

    return this.errors.length === 0;
  }

  public validateFilesPresence(fileNames: string[]): void {
    const lower = fileNames.map((f) => f.toLowerCase());
    if (!lower.some((f) => f.includes('filed_accounts'))) {
      this.warnings.push({
        field: 'filed_accounts.csv',
        message: 'filed_accounts.csv is missing or empty; SoA variance testing will be skipped',
        severity: 'warning'
      });
    }
    if (!lower.some((f) => f.includes('bank_transactions') || f.includes('bank_statements'))) {
      this.warnings.push({
        field: 'bank_transactions.csv',
        message: 'bank_transactions.csv is missing or empty; TUV screening and pension matching will be limited',
        severity: 'warning'
      });
    }
    if (!lower.some((f) => f.includes('statement_of_affairs'))) {
      this.warnings.push({
        field: 'statement_of_affairs.csv',
        message: 'statement_of_affairs.csv is missing; Statement of Affairs reconciliation will be incomplete',
        severity: 'warning'
      });
    }
  }

  public getReport(): ValidationReport {
    return {
      valid: this.errors.length === 0,
      errors: [...this.errors],
      warnings: [...this.warnings]
    };
  }
}
