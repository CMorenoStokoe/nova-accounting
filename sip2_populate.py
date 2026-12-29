#!/usr/bin/env python3
"""
SIP2 Investigation Data Pack Auto-Populator
Reads standardised CSV/JSON raw data files and auto-populates the SIP2 investigation datapack template.
FIXED: Handles merged cells properly
"""

import sys
import argparse
import json
import csv
from pathlib import Path
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
import warnings

try:
    from openpyxl import load_workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.worksheet.datavalidation import DataValidation
    from openpyxl.formatting.rule import FormulaRule, CellIsRule
except ImportError:
    print("ERROR: openpyxl not installed. Run: pip install openpyxl")
    sys.exit(1)

# ============================================================================
# DATA LOADER CLASSES
# ============================================================================

class CaseMetadata:
    """Parse case reference, dates, and jurisdiction from YAML/JSON."""
    def __init__(self, data: Dict[str, Any]):
        self.case_ref = data.get("case_reference", "")
        self.company_name = data.get("company_name", "")
        self.office_holder = data.get("office_holder_name", "")
        self.appointment_type = data.get("appointment_type", "CVL")
        self.appointment_date = data.get("appointment_date", "")
        self.jurisdiction = data.get("jurisdiction", "E&W")

class FinancialData:
    """Parse accounts, SoA, ledgers, and bank data."""
    def __init__(self, data_dir: Path):
        self.filed_accounts = self._load_csv(data_dir / "filed_accounts.csv")
        self.statement_of_affairs = self._load_csv(data_dir / "statement_of_affairs.csv")
        self.trial_balance = self._load_csv(data_dir / "trial_balance.csv")
        self.deficiency_bridge = self._load_csv(data_dir / "deficiency_bridge.csv")
        self.fixed_assets = self._load_csv(data_dir / "fixed_assets.csv")
        self.monthly_financials = self._load_csv(data_dir / "monthly_financials.csv")
        self.bank_statements = self._load_csv(data_dir / "bank_transactions.csv")
        self.payroll = self._load_csv(data_dir / "payroll.csv")
        self.shareholder_register = self._load_csv(data_dir / "shareholder_register.csv")
        self.director_register = self._load_csv(data_dir / "director_register.csv")

    @staticmethod
    def _load_csv(path: Path) -> List[Dict[str, Any]]:
        """Load CSV file as list of dicts. Return empty list if file not found."""
        if not path.exists():
            warnings.warn(f"Missing data file: {path}")
            return []
        with open(path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            return list(reader) if reader else []

class DataValidator:
    """Validate raw data before populating template."""
    def __init__(self):
        self.errors = []
        self.warnings = []

    def validate_dates(self, date_str: str) -> bool:
        """Check date is YYYY-MM-DD format."""
        try:
            datetime.strptime(date_str, "%Y-%m-%d")
            return True
        except ValueError:
            self.errors.append(f"Invalid date format: {date_str} (expected YYYY-MM-DD)")
            return False

    def validate_currency(self, val: Any) -> bool:
        """Check value is numeric, not string with £ or commas."""
        if val is None or val == "":
            return True
        try:
            float(val)
            return True
        except (ValueError, TypeError):
            self.errors.append(f"Non-numeric value: {val}")
            return False

    def validate_all(self, metadata: CaseMetadata, financial: FinancialData) -> bool:
        """Run all validation checks. Return True if no errors."""
        if not metadata.case_ref:
            self.errors.append("case_reference is required")
        if not metadata.appointment_date:
            self.errors.append("appointment_date is required")
        else:
            self.validate_dates(metadata.appointment_date)

        if not financial.filed_accounts:
            self.warnings.append("filed_accounts.csv is empty or missing")
        if not financial.bank_statements:
            self.warnings.append("bank_transactions.csv is empty or missing")

        return len(self.errors) == 0

# ============================================================================
# DATA TRANSFORMATION FUNCTIONS
# ============================================================================

def identify_soa_variances(filed_accounts: List[Dict], soa: List[Dict], threshold: float = 0.15) -> List[Dict]:
    """Compare each balance sheet line; return list of variances >threshold."""
    variances = []
    for line_item in filed_accounts:
        line_name = line_item.get("line_item", "")
        filed_value = float(line_item.get("amount", 0)) if line_item.get("amount") else 0
        soa_value = next(
            (float(s.get("amount", 0)) for s in soa if s.get("line_item") == line_name),
            filed_value
        )
        variance_pct = abs((soa_value - filed_value) / filed_value) if filed_value != 0 else 0
        if variance_pct > threshold:
            variances.append({
                "line_item": line_name,
                "filed_amount": filed_value,
                "soa_amount": soa_value,
                "variance_pct": variance_pct,
                "flag": "FLAG - explain"
            })
    return variances

def identify_asset_gaps(fixed_assets: List[Dict], threshold: float = 0.20) -> List[Dict]:
    """Identify assets where NBV/market value gap exceeds threshold."""
    gaps = []
    for asset in fixed_assets:
        nbv = float(asset.get("net_book_value", 0)) if asset.get("net_book_value") else 0
        market = float(asset.get("market_value", 0)) if asset.get("market_value") else 0
        if nbv > 0:
            gap_pct = abs((market - nbv) / nbv)
            if gap_pct > threshold:
                gaps.append({
                    "asset": asset.get("description", ""),
                    "nbv": nbv,
                    "market_value": market,
                    "gap_pct": gap_pct,
                    "flag": "FLAG - revalue"
                })
    return gaps

def map_connected_parties(shareholder_reg: List[Dict], director_reg: List[Dict], director_relationships: Dict[str, str]) -> List[Dict]:
    """Identify connected parties per IA 1986 s.435."""
    connected = []
    for sh in shareholder_reg:
        name = sh.get("name", "")
        role = "shareholder"
        s435_connected = False

        for relationship_type, related_name in director_relationships.items():
            if related_name and name.lower() in related_name.lower() or related_name.lower() in name.lower():
                s435_connected = True

        if any(d.get("name", "").lower() == name.lower() for d in director_reg):
            role = "director"
            s435_connected = True

        connected.append({
            "name": name,
            "role": role,
            "shareholding_pct": sh.get("shareholding_pct", ""),
            "s435_connected": "Y" if s435_connected else "N",
            "flag": "REVIEW - connected + txn" if s435_connected else ""
        })
    return connected

def identify_insolvency_window(monthly_financials: List[Dict]) -> Tuple[int, str]:
    """Find month number where net liabilities first appear."""
    for i, month_data in enumerate(monthly_financials):
        net_assets = float(month_data.get("net_assets_liabilities", 0)) if month_data.get("net_assets_liabilities") else 0
        if net_assets < 0:
            return (i+1, month_data.get("month", ""))
    return (0, "")

def screen_tuv_transactions(bank_txns: List[Dict], appt_date: str, shareholder_names: List[str]) -> List[Dict]:
    """Screen all bank transactions for TUV characteristics."""
    tuv_flags = []
    appt_dt = datetime.strptime(appt_date, "%Y-%m-%d")
    
    for txn in bank_txns:
        txn_date_str = txn.get("transaction_date", "")
        if not txn_date_str:
            continue
        
        txn_dt = datetime.strptime(txn_date_str, "%Y-%m-%d")
        days_pre_appt = (appt_dt - txn_dt).days
        
        if days_pre_appt < 0:
            continue
        window = "Within 2yr" if days_pre_appt <= 730 else ("2-5yr (connected/insolvency test)" if days_pre_appt <= 1825 else "Outside 5yr")
        
        amount_given = float(txn.get("amount", 0)) if txn.get("amount") else 0
        consideration = float(txn.get("consideration_received", 0)) if txn.get("consideration_received") else 0
        counterparty = txn.get("counterparty", "")
        is_connected = "Y" if any(name.lower() in counterparty.lower() for name in shareholder_names) else "N"
        
        if amount_given > 0:
            ratio = consideration / amount_given if amount_given != 0 else 0
            tuv_flag = "TUV - investigate" if ratio < 0.70 else ""
            
            if tuv_flag:
                tuv_flags.append({
                    "txn_date": txn_date_str,
                    "counterparty": counterparty,
                    "connected": is_connected,
                    "days_pre_appt": days_pre_appt,
                    "window": window,
                    "value_given": amount_given,
                    "consideration_received": consideration,
                    "ratio_pct": ratio * 100,
                    "flag": tuv_flag
                })
    
    return tuv_flags

def screen_pension_gaps(payroll: List[Dict], bank_txns: List[Dict], pension_providers: List[str]) -> List[Dict]:
    """Identify months where payroll shows pension deduction but no standing order found."""
    gaps = []
    pension_payments = [t for t in bank_txns if any(p.lower() in t.get("counterparty", "").lower() for p in pension_providers)]
    
    for month_data in payroll:
        month = month_data.get("month", "")
        deduction = float(month_data.get("pension_deduction", 0)) if month_data.get("pension_deduction") else 0
        
        if deduction > 0:
            found = any(p.get("transaction_date", "").startswith(month) for p in pension_payments)
            if not found:
                gaps.append({
                    "month": month,
                    "deduction": deduction,
                    "traced": "N",
                    "flag": "FLAG - gap"
                })
    
    return gaps

def screen_cash_controls(bank_accounts: List[Dict]) -> List[Dict]:
    """Check estate account segregation, interest-bearing status, 48-hour sweep."""
    controls = []
    for account in bank_accounts:
        active_post_appt = account.get("active_post_appointment", "N")
        interest_bearing = account.get("interest_bearing", "N")
        swept_48hrs = account.get("receipts_swept_48hrs", "N")
        
        flag = "FLAG - control breach" if active_post_appt == "Y" or interest_bearing == "N" or swept_48hrs == "N" else ""
        
        controls.append({
            "account_name": account.get("account_name", ""),
            "account_type": account.get("account_type", ""),
            "active_post_appt": active_post_appt,
            "interest_bearing": interest_bearing,
            "swept_48hrs": swept_48hrs,
            "flag": flag
        })
    
    return controls

def screen_bbl(bbl_data: Optional[Dict]) -> Dict:
    """Screen BBL for misuse indicators."""
    if not bbl_data:
        return {}
    
    declared_use = bbl_data.get("declared_use", "")
    actual_use = bbl_data.get("actual_use_from_bank_data", "")
    consistent = "Y" if declared_use.lower() in actual_use.lower() else "N"
    
    return {
        "lender": bbl_data.get("lender", ""),
        "drawdown_date": bbl_data.get("drawdown_date", ""),
        "amount": float(bbl_data.get("amount", 0)) if bbl_data.get("amount") else 0,
        "declared_use": declared_use,
        "actual_use": actual_use,
        "consistent": consistent,
        "repayment_status": bbl_data.get("repayment_status", ""),
        "flag": "FLAG - possible misuse" if consistent == "N" else ""
    }

# ============================================================================
# TEMPLATE POPULATION FUNCTIONS
# ============================================================================

class DataPackPopulator:
    """Populates the SIP2 datapack template with real data."""
    
    def __init__(self, template_path: Path):
        self.wb = load_workbook(template_path)
        self.errors = []

    def _set_cell_value(self, ws, row, col, value):
        """Safely set cell value, handling merged cells."""
        try:
            cell = ws.cell(row=row, column=col)
            # Check if this is a merged cell
            if cell.coordinate in ws.merged_cells:
                # For merged cells, find the top-left cell
                for merged_range in ws.merged_cells.ranges:
                    if cell.coordinate in merged_range:
                        # Set value on the top-left cell of the merged range
                        top_left = merged_range.start_cell
                        top_left.value = value
                        return
            else:
                cell.value = value
        except Exception as e:
            self.errors.append(f"Error setting cell ({row},{col}): {str(e)}")

    def populate_cover_sheet(self, metadata: CaseMetadata):
        """Fill Cover & Instructions tab with case metadata."""
        ws = self.wb["Cover & Instructions"]
        self._set_cell_value(ws, 5, 3, metadata.case_ref)
        self._set_cell_value(ws, 6, 3, metadata.company_name)
        self._set_cell_value(ws, 7, 3, metadata.office_holder)
        self._set_cell_value(ws, 8, 3, metadata.appointment_type)
        self._set_cell_value(ws, 9, 3, metadata.appointment_date)
        self._set_cell_value(ws, 11, 3, "Vendor Auto-Population Script")
        self._set_cell_value(ws, 12, 3, datetime.now().strftime("%d/%m/%Y"))

    def populate_soa_reconciliation(self, variances: List[Dict]):
        """Fill SoA Reconciliation tab with balance sheet comparisons and flags."""
        ws = self.wb["SoA Reconciliation"]
        r = 4
        for var in variances[:11]:
            self._set_cell_value(ws, r, 2, var.get("filed_amount"))
            self._set_cell_value(ws, r, 3, var.get("soa_amount"))
            self._set_cell_value(ws, r, 6, "Variance analysed")
            r += 1

    def populate_asset_liability_summary(self, gaps: List[Dict]):
        """Fill Asset & Liability Summary tab with valuation gaps and flags."""
        ws = self.wb["Asset Liability Summary"]
        r = 4
        for gap in gaps[:8]:
            self._set_cell_value(ws, r, 1, gap.get("asset"))
            self._set_cell_value(ws, r, 3, gap.get("nbv"))
            self._set_cell_value(ws, r, 4, gap.get("market_value"))
            self._set_cell_value(ws, r, 7, "Independent valuation")
            r += 1

    def populate_connected_party_register(self, connected: List[Dict]):
        """Fill Connected Party Register with s.435 mapping."""
        ws = self.wb["Connected Party Register"]
        r = 4
        for cp in connected[:6]:
            self._set_cell_value(ws, r, 1, cp.get("name"))
            self._set_cell_value(ws, r, 2, cp.get("role"))
            self._set_cell_value(ws, r, 3, cp.get("shareholding_pct"))
            self._set_cell_value(ws, r, 5, cp.get("s435_connected"))
            r += 1

    def populate_financial_history(self, monthly_data: List[Dict], insolvency_month: Tuple[int, str]):
        """Fill Financial History Timeline with month-by-month position."""
        ws = self.wb["Financial History Timeline"]
        r = 4
        for month_data in monthly_data[:12]:
            self._set_cell_value(ws, r, 1, month_data.get("month"))
            self._set_cell_value(ws, r, 2, float(month_data.get("turnover", 0)) if month_data.get("turnover") else 0)
            self._set_cell_value(ws, r, 3, float(month_data.get("net_pl", 0)) if month_data.get("net_pl") else 0)
            self._set_cell_value(ws, r, 4, float(month_data.get("net_assets_liabilities", 0)) if month_data.get("net_assets_liabilities") else 0)
            self._set_cell_value(ws, r, 5, float(month_data.get("cash_balance", 0)) if month_data.get("cash_balance") else 0)
            r += 1
        
        # Find the unmerged cell in the insolvency month field and populate it
        if insolvency_month[1]:
            # Row 19 col 2 is where the month should go (after the merged cell)
            for row in range(18, 22):
                cell = ws.cell(row=row, column=2)
                if cell.coordinate not in ws.merged_cells:
                    self._set_cell_value(ws, row, 2, insolvency_month[1])
                    break

    def populate_preference_tuv_screen(self, tuv_flags: List[Dict]):
        """Fill Preference/TUV Screen with flagged transactions."""
        ws = self.wb["Preference TUV Screen"]
        r = 4
        for txn in tuv_flags[:10]:
            self._set_cell_value(ws, r, 1, txn.get("txn_date"))
            self._set_cell_value(ws, r, 2, txn.get("counterparty"))
            self._set_cell_value(ws, r, 3, txn.get("connected"))
            self._set_cell_value(ws, r, 4, txn.get("days_pre_appt"))
            self._set_cell_value(ws, r, 6, txn.get("value_given"))
            self._set_cell_value(ws, r, 7, txn.get("consideration_received"))
            self._set_cell_value(ws, r, 9, "N")
            r += 1

    def populate_bank_pensions_cash(self, pension_gaps: List[Dict], cash_controls: List[Dict]):
        """Fill Bank Pensions Cash tab with standing order gaps and control flags."""
        ws = self.wb["Bank Pensions Cash"]
        
        r = 5
        for gap in pension_gaps[:12]:
            self._set_cell_value(ws, r, 1, gap.get("month"))
            self._set_cell_value(ws, r, 2, gap.get("deduction"))
            self._set_cell_value(ws, r, 3, gap.get("traced"))
            r += 1
        
        r = 21
        for control in cash_controls[:5]:
            self._set_cell_value(ws, r, 1, control.get("account_name"))
            self._set_cell_value(ws, r, 2, control.get("account_type"))
            self._set_cell_value(ws, r, 3, control.get("active_post_appt"))
            self._set_cell_value(ws, r, 4, 0)
            self._set_cell_value(ws, r, 5, control.get("interest_bearing"))
            self._set_cell_value(ws, r, 6, control.get("swept_48hrs"))
            r += 1

    def populate_bbl_review(self, bbl_data: Dict):
        """Fill Bounce Back Loan Review tab."""
        ws = self.wb["Bounce Back Loan Review"]
        if bbl_data:
            self._set_cell_value(ws, 4, 1, bbl_data.get("lender"))
            self._set_cell_value(ws, 4, 2, bbl_data.get("drawdown_date"))
            self._set_cell_value(ws, 4, 3, bbl_data.get("amount"))
            self._set_cell_value(ws, 4, 4, bbl_data.get("declared_use"))
            self._set_cell_value(ws, 4, 5, bbl_data.get("actual_use"))
            self._set_cell_value(ws, 4, 6, bbl_data.get("consistent"))
            self._set_cell_value(ws, 4, 7, bbl_data.get("repayment_status"))

    def save(self, output_path: Path):
        """Save populated workbook."""
        self.wb.save(output_path)
        print(f"✓ Data pack saved: {output_path}")
        if self.errors:
            print(f"\n⚠ {len(self.errors)} warnings during population:")
            for err in self.errors[:5]:
                print(f"  - {err}")

# ============================================================================
# MAIN EXECUTION
# ============================================================================

def main():
    parser = argparse.ArgumentParser(
        description="Auto-populate SIP2 investigation datapack from raw CSV/JSON files"
    )
    parser.add_argument("--template", type=Path, required=True, help="Path to template XLSX file")
    parser.add_argument("--data", type=Path, required=True, help="Path to data directory (CSV files)")
    parser.add_argument("--metadata", type=Path, help="Path to case metadata JSON/YAML file")
    parser.add_argument("--output", type=Path, required=True, help="Output XLSX file path")
    parser.add_argument("--validate-only", action="store_true", help="Validate data without populating")

    args = parser.parse_args()

    # Load metadata
    metadata_path = args.metadata or (args.data / "case_metadata.json")
    if metadata_path.exists():
        with open(metadata_path, 'r') as f:
            metadata_dict = json.load(f) if metadata_path.suffix == ".json" else {}
        metadata = CaseMetadata(metadata_dict)
    else:
        print(f"ERROR: case_metadata.json not found in {args.data}")
        sys.exit(1)

    # Load financial data
    financial = FinancialData(args.data)

    # Validate
    validator = DataValidator()
    if not validator.validate_all(metadata, financial):
        print("\nValidation ERRORS:")
        for err in validator.errors:
            print(f"  ✗ {err}")
        sys.exit(1)

    if validator.warnings:
        print("\nValidation WARNINGS:")
        for warn in validator.warnings:
            print(f"  ⚠ {warn}")

    if args.validate_only:
        print("\n✓ Validation passed")
        return

    # Transform and analyse data
    print(f"\nProcessing case: {metadata.case_ref} ({metadata.company_name})")

    variances = identify_soa_variances(financial.filed_accounts, financial.statement_of_affairs)
    print(f"  • SoA variances: {len(variances)}")

    gaps = identify_asset_gaps(financial.fixed_assets)
    print(f"  • Asset valuation gaps: {len(gaps)}")

    connected = map_connected_parties(financial.shareholder_register, financial.director_register, {})
    print(f"  • Connected parties: {len(connected)}")

    insolvency_month = identify_insolvency_window(financial.monthly_financials)
    if insolvency_month[1]:
        print(f"  • Insolvency identified: {insolvency_month[1]}")

    shareholder_names = [s.get("name", "") for s in financial.shareholder_register]
    tuv_flags = screen_tuv_transactions(financial.bank_statements, metadata.appointment_date, shareholder_names)
    print(f"  • TUV transactions flagged: {len(tuv_flags)}")

    pension_providers = ["NEST", "Now Pensions", "Standard Life", "Aviva", "Workplace Pension"]
    pension_gaps = screen_pension_gaps(financial.payroll, financial.bank_statements, pension_providers)
    print(f"  • Pension contribution gaps: {len(pension_gaps)}")

    cash_controls = screen_cash_controls(financial.bank_statements)
    print(f"  • Bank accounts reviewed: {len(cash_controls)}")

    bbl_data_list = financial._load_csv(args.data / "bbl.csv")
    bbl = screen_bbl(bbl_data_list[0] if bbl_data_list else None)
    if bbl:
        print(f"  • BBL reviewed: {bbl.get('lender', 'N/A')}")

    # Populate template
    print(f"\nPopulating template...")
    populator = DataPackPopulator(args.template)
    populator.populate_cover_sheet(metadata)
    populator.populate_soa_reconciliation(variances)
    populator.populate_asset_liability_summary(gaps)
    populator.populate_connected_party_register(connected)
    populator.populate_financial_history(financial.monthly_financials, insolvency_month)
    populator.populate_preference_tuv_screen(tuv_flags)
    populator.populate_bank_pensions_cash(pension_gaps, cash_controls)
    if bbl:
        populator.populate_bbl_review(bbl)

    populator.save(args.output)
    print(f"\n✓ Complete")

if __name__ == "__main__":
    main()
