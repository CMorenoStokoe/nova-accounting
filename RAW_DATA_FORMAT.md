# SIP2 Data Pack Auto-Populator — Raw Data Format Specification

## Overview

The auto-populator script reads standardised CSV and JSON files from a case data directory and populates the SIP2 investigation datapack template with:
- Real financial data (accounts, bank transactions, payroll)
- Automated calculations (reconciliation variances, deficiency bridge, asset gaps)
- Flag logic (SoA mismatches, TUV screen, pension gaps, cash control breaches)
- Pre-filled dropdowns and conditional formatting

All input data is **optional** — missing files result in warnings, not errors. The script will populate what it can and leave input cells blank where data is unavailable.

---

## Directory Structure

```
case_data/
├── case_metadata.json           [REQUIRED] Case reference, dates, jurisdiction
├── filed_accounts.csv           [OPTIONAL] Last 2–3 years' accounts (line by line)
├── statement_of_affairs.csv     [OPTIONAL] SoA (line by line)
├── trial_balance.csv            [OPTIONAL] Trial balance at appointment date
├── deficiency_bridge.csv        [OPTIONAL] Bridge components: P&L, impairments, etc.
├── fixed_assets.csv             [OPTIONAL] Fixed asset register with NBV & market value
├── monthly_financials.csv       [OPTIONAL] 12 months pre-appointment P&L & position
├── bank_transactions.csv        [OPTIONAL] Full bank export (12 months pre-appt)
├── payroll.csv                  [OPTIONAL] 12 months pre-appointment payroll
├── shareholder_register.csv     [OPTIONAL] Shareholders & shareholding percentages
├── director_register.csv        [OPTIONAL] Directors & positions
├── bbl.csv                      [OPTIONAL] Bounce Back Loan drawdown & use of funds
├── bank_accounts.csv            [OPTIONAL] Estate bank account details & controls
├── creditor_claims.csv          [OPTIONAL] Admitted creditor claims (for later phases)
└── evidence_log.csv             [OPTIONAL] Document receipt tracking
```

---

## 1. case_metadata.json (REQUIRED)

JSON file with case reference, dates, and appointment details.

**Format:**
```json
{
  "case_reference": "CVL-2023-0231",
  "company_name": "Example Trading Ltd",
  "office_holder_name": "J. Smith FIP",
  "appointment_type": "CVL",
  "appointment_date": "2023-06-15",
  "jurisdiction": "E&W",
  "sector": "Manufacturing",
  "previous_turnover": 1500000,
  "estimated_unsecured_debt": 450000
}
```

**Fields:**
- `case_reference` (string): Unique case ID (e.g., CVL-2023-0231, SCOT-2023-0117)
- `company_name` (string): Company or debtor name
- `office_holder_name` (string): Appointed IP or trustee name
- `appointment_type` (string): CVL / Administration / Bankruptcy / IVA / CVA
- `appointment_date` (string): **YYYY-MM-DD** format, mandatory
- `jurisdiction` (string): E&W or Scotland
- `sector` (string): Manufacturing, Retail, Services, etc.
- `previous_turnover` (number): Last full-year turnover before insolvency (optional, for context)
- `estimated_unsecured_debt` (number): Estimated total unsecured liabilities (optional)

---

## 2. filed_accounts.csv

Last 2–3 years' filed accounts at Companies House, broken down by balance sheet line.

**Format:**
```
year,line_item,line_item_category,amount
2023-12-31,Fixed assets - property,fixed_assets,650000
2023-12-31,Fixed assets - plant & equipment,fixed_assets,120000
2023-12-31,Fixed assets - other,fixed_assets,45000
2023-12-31,Stock / work in progress,current_assets,280000
2023-12-31,Trade debtors,current_assets,195000
2023-12-31,Cash at bank,current_assets,67800
2023-12-31,Other current assets,current_assets,12000
2023-12-31,Trade creditors,current_liabilities,290000
2023-12-31,Bank loans / overdraft,current_liabilities,85000
2023-12-31,HMRC liabilities,current_liabilities,34500
2023-12-31,Other liabilities,current_liabilities,128000
2023-12-31,Directors' loan account,non_current,45000
2023-12-31,Retained earnings,equity,-85000
2022-12-31,Fixed assets - property,fixed_assets,680000
...
```

**Fields:**
- `year` (string): Balance sheet date **YYYY-MM-DD**
- `line_item` (string): Balance sheet line description (e.g., "Fixed assets - property")
- `line_item_category` (string): fixed_assets, current_assets, current_liabilities, non_current, equity (for grouping/validation)
- `amount` (number): £ amount, no commas, no £ symbol. Can be negative for equity/liabilities.

**Notes:**
- Include at least 2 years for year-on-year comparison
- Each year's total should reconcile to the filed accounts summary
- Leave blank (empty cell) for zero amounts, not "0"

---

## 3. statement_of_affairs.csv

The directors' Statement of Affairs, line by line (same structure as filed_accounts.csv but as at appointment date).

**Format:**
```
line_item,line_item_category,amount,valuation_method
Fixed assets - property,fixed_assets,620000,Directors' estimate
Fixed assets - plant & equipment,fixed_assets,95000,Last fixed asset register
Fixed assets - other,fixed_assets,0,Written off
Stock / work in progress,current_assets,185000,Conservative estimate
Trade debtors,current_assets,142000,Aged debtor list
Cash at bank,current_assets,18500,Bank statement
Other current assets,current_assets,0,N/A
Trade creditors,current_liabilities,-290000,Accounts payable
Bank loans / overdraft,current_liabilities,-85000,Bank statement
HMRC liabilities,current_liabilities,-34500,HMRC notice
Other liabilities,current_liabilities,-128000,Accruals & provisions
Directors' loan account,non_current,-45000,Directors' agreement
```

**Fields:**
- `line_item` (string): SoA line description
- `line_item_category` (string): fixed_assets, current_assets, current_liabilities, non_current, equity
- `amount` (number): £ amount at appointment date
- `valuation_method` (string): Basis for the figure (e.g., "Independent valuation", "Directors' estimate", "Bank statement", "Last filed accounts")

**Notes:**
- This is compared line-by-line to filed_accounts.csv to identify variances
- Variances >15% without a note in the SoA commentary are flagged as "FLAG - explain"
- Include explanations (e.g., "Written off", "Sold pre-appointment") for significant gaps

---

## 4. deficiency_bridge.csv

Components of the deficiency account, showing how net assets moved from the last filed accounts to the SoA deficiency.

**Format:**
```
component,amount,notes
Net assets per last filed accounts,-85000,2023-12-31 position
Trading loss (6 months pre-appointment),-145000,Jan-Jun 2024 management accounts
Asset write-downs (stock impairment),-52000,Obsolete inventory written off
Asset write-downs (fixed asset revaluation),-28000,Property market downturn
Litigation costs,-15000,Settlement paid pre-appointment
Extraordinary items,-8000,Redundancy costs
Other movements,0,
Calculated deficiency,-333000,Sum of above
```

**Fields:**
- `component` (string): Deficiency bridge line description
- `amount` (number): £ impact (negative = worsening the position)
- `notes` (string): Explanation/source

**Notes:**
- The script calculates the expected deficiency by summing all components
- The result is compared to the stated SoA deficiency; any unexplained gap is flagged as "FLAG - reconcile"
- Include as many lines as needed; common ones are listed above

---

## 5. fixed_assets.csv

Fixed asset register with both net book value (from accounts) and current market/forced-sale value (for valuation gap analysis).

**Format:**
```
asset_id,description,category,quantity,net_book_value,market_value,valuation_method,depreciation_rate,purchase_date
FA-001,Freehold property - main building,property,1,650000,580000,2024 surveyor valuation,N/A,2005-03-15
FA-002,Leasehold property - warehouse,property,1,0,0,Lease surrendered 2024,N/A,2010-01-01
FA-003,CNC machinery (unit 1),plant,2,65000,48000,Trade auction comparables,10%,2018-06-20
FA-004,Hydraulic press (unit 2),plant,1,32000,22000,Trade auction comparables,10%,2017-09-10
FA-005,Forklift trucks,plant,3,16000,8500,Second-hand market,20%,2019-12-01
FA-006,Computer & office equipment,plant,N/A,7000,1500,Cost,33%,2020-01-15
FA-007,Motors & vehicles,vehicles,2,0,0,Disposed of 2024,20%,2015-04-01
FA-008,Trademark - customer list,intangible,1,45000,0,No independent market,N/A,2001-01-01
```

**Fields:**
- `asset_id` (string): Internal reference (e.g., FA-001)
- `description` (string): Asset description
- `category` (string): property, plant, vehicles, intangible, other
- `quantity` (number or "N/A"): Count of items
- `net_book_value` (number): NBV per latest accounts
- `market_value` (number): Current market/forced-sale value (independent valuation, auction comps, etc.)
- `valuation_method` (string): Basis for market value (e.g., "Independent surveyor", "Trade auction comparables", "Cost approach")
- `depreciation_rate` (string or number): Annual depreciation % (informational)
- `purchase_date` (string): **YYYY-MM-DD** (informational)

**Notes:**
- Variances between NBV and market value >20% are flagged as "FLAG - revalue" for the case team to review
- Include both assets held and those disposed of (with £0 market value)
- Leave blank for N/A fields, not "0"

---

## 6. monthly_financials.csv

Month-by-month P&L and balance sheet position for the 12 months preceding appointment (moving backwards from appointment date).

**Format:**
```
month,month_number,turnover,cost_of_sales,gross_profit,operating_expenses,operating_profit,net_pl,cash_balance,current_assets,current_liabilities,net_assets_liabilities,notes
2024-06,12,120000,72000,48000,45000,3000,2500,18500,195000,290000,-95000,Month of appointment (partial)
2024-05,11,135000,81000,54000,48000,6000,5000,64000,215000,310000,-95000,
2024-04,10,142000,85000,57000,50000,7000,5500,68000,225000,315000,-90000,
2024-03,9,128000,77000,51000,46000,5000,4000,63000,210000,305000,-95000,
2024-02,8,115000,69000,46000,44000,2000,1500,58000,195000,295000,-100000,Reduced turnover
2024-01,7,110000,66000,44000,42000,2000,1500,56500,190000,290000,-100000,
2023-12,6,145000,87000,58000,52000,6000,5500,55000,215000,310000,-95000,Q4 peak season
2023-11,5,138000,83000,55000,50000,5000,4500,49500,205000,305000,-100000,
2023-10,4,132000,79000,53000,48000,5000,4500,45000,200000,300000,-100000,
2023-09,3,125000,75000,50000,46000,4000,3500,40500,195000,295000,-100000,
2023-08,2,120000,72000,48000,45000,3000,2500,38000,185000,285000,-100000,
2023-07,1,118000,71000,47000,44000,3000,2500,35500,180000,280000,-100000,First month in lookback
```

**Fields:**
- `month` (string): **YYYY-MM** (backwards from appointment)
- `month_number` (number): 1 = oldest, 12 = most recent (pre-appointment)
- `turnover` (number): Monthly revenue
- `cost_of_sales` (number): COGS
- `gross_profit` (number): Turnover − COGS
- `operating_expenses` (number): Opex (salaries, rent, utilities, etc.)
- `operating_profit` (number): Gross profit − opex
- `net_pl` (number): Net profit/(loss) for the month
- `cash_balance` (number): Month-end cash position
- `current_assets` (number): Month-end CA
- `current_liabilities` (number): Month-end CL
- `net_assets_liabilities` (number): CA − CL (negative = insolvent)
- `notes` (string): Context (e.g., "Reduced turnover", "Q4 peak season", "Month of appointment")

**Notes:**
- The script identifies the first month showing net liabilities (insolvency point) and flags it on the Financial History Timeline tab
- Rows with net_assets_liabilities < 0 are automatically flagged as "Insolvent (N)" on the template
- Months should be in reverse chronological order (most recent first)

---

## 7. bank_transactions.csv

Full bank statement export for all accounts, 12 months pre-appointment. Used for:
- Pension standing order checks
- TUV transaction screening
- Preference pattern analysis
- Cash control checks

**Format:**
```
transaction_date,transaction_id,account_name,transaction_type,counterparty,reference,amount,balance_after,is_standing_order,pension_provider_match,notes
2024-06-14,TXN-98765,Main Business Account,Transfer out,Example Creditor Ltd,INV-2024-1234,28500,18500,N,,Payment for goods
2024-06-14,TXN-98764,Main Business Account,Standing order,NEST Pension Scheme,20240614-NEST,4200,47000,Y,NEST,Auto-enrolment contribution
2024-06-01,TXN-98700,Main Business Account,BACS receipt,Customer A Ltd,Invoice 001/2024,15000,42800,N,,Trade receivable
2024-05-31,TXN-98699,Main Business Account,Standing order,Standard Life,SL-EMP-2024,3500,27800,Y,Standard Life,Employer pension
2024-05-31,TXN-98698,Main Business Account,Standing order,HMRC,PAYE/NIC May 2024,8900,31300,Y,,Tax payment
2024-05-28,TXN-98650,Main Business Account,Cheque,John Smith (director),Loan repayment,15000,40200,N,director_loan,Director loan repayment
2024-05-15,TXN-98600,Main Business Account,BACS receipt,Customer B Ltd,Invoice 002/2024,18000,55200,N,,Trade receivable
2024-05-10,TXN-98580,Local Trading Account,BACS receipt,Walk-in customers,Daily takings,3200,8900,N,,Cash receipts from till
2024-05-09,TXN-98579,Local Trading Account,Transfer out,Main Business Account,Sweep transfer,5000,5700,N,,Daily sweep to main account
2024-04-30,TXN-98500,Main Business Account,Standing order,NEST Pension Scheme,20240430-NEST,4200,25800,Y,NEST,Auto-enrolment contribution
...
```

**Fields:**
- `transaction_date` (string): **YYYY-MM-DD**
- `transaction_id` (string): Unique transaction reference (bank feed reference or custom ID)
- `account_name` (string): Account name (e.g., "Main Business Account", "Local Trading Account")
- `transaction_type` (string): Standing order, BACS, Cheque, Transfer, Sweep, Direct debit, etc.
- `counterparty` (string): Who received/sent the money
- `reference` (string): Payment reference (invoice number, cheque number, etc.)
- `amount` (number): £ amount (positive = debit/payment, negative = credit/receipt)
- `balance_after` (number): Account balance after transaction
- `is_standing_order` (string): Y/N — is this a recurring standing order?
- `pension_provider_match` (string): Matched pension provider name (NEST, Now Pensions, Standard Life, etc.) if detected, else blank
- `notes` (string): Transaction context

**Notes:**
- The script uses this to:
  - Identify standing orders to known pension providers and match against payroll deductions (flags gaps as "FLAG - gap")
  - Screen for TUV transactions (amount < consideration received by >30%)
  - Identify preference patterns (selective payments to connected parties)
  - Check local account activity post-appointment (should be zero)
  - Identify interest-bearing vs. non-interest-bearing accounts
- Include **all accounts** (main estate account, local trading accounts, director loan accounts, even closed accounts)
- Payments are positive, receipts are negative (or use consistent debit/credit convention, but must be consistent)

---

## 8. payroll.csv

Monthly payroll records for 12 months pre-appointment. Shows employee counts, gross pay, deductions, and pension contributions.

**Format:**
```
month,month_end_date,gross_payroll,employee_count,statutory_ni,paye_tax,pension_employee_deduction,pension_employer_contribution,net_pay,total_paye_ni_due,notes
2024-06,2024-06-30,45000,15,3200,6700,4200,4200,30900,9900,Partial month (to 14th)
2024-05,2024-05-31,48000,16,3400,7100,4500,4500,33000,10500,
2024-04,2024-04-30,50000,17,3500,7400,4800,4800,34300,10900,
2024-03,2024-03-31,48000,16,3400,7100,4500,4500,33000,10500,
2024-02,2024-02-29,45000,15,3200,6700,4200,4200,30900,9900,
2024-01,2024-01-31,46000,15,3300,6800,4300,4300,31600,10100,
2023-12,2023-12-31,52000,17,3600,7600,4900,4900,35900,11200,Q4 bonus month
2023-11,2023-11-30,48000,16,3400,7100,4500,4500,33000,10500,
2023-10,2023-10-31,48000,16,3400,7100,4500,4500,33000,10500,
2023-09,2023-09-30,45000,15,3200,6700,4200,4200,30900,9900,
2023-08,2023-08-31,44000,15,3100,6600,4100,4100,30200,9700,
2023-07,2023-07-31,43000,14,3000,6400,4000,4000,29600,9400,
```

**Fields:**
- `month` (string): **YYYY-MM**
- `month_end_date` (string): **YYYY-MM-DD**
- `gross_payroll` (number): Total gross pay for all employees
- `employee_count` (number): Number of employees at month-end
- `statutory_ni` (number): Employer's National Insurance
- `paye_tax` (number): Total PAYE tax withheld from employees
- `pension_employee_deduction` (number): Total employee pension contributions deducted from pay
- `pension_employer_contribution` (number): Employer pension contributions (should match if going to same provider)
- `net_pay` (number): Gross − deductions (what employees actually received)
- `total_paye_ni_due` (number): PAYE + employer NI (total HMRC liability for the month)
- `notes` (string): Context (e.g., "Q4 bonus month", "Partial month")

**Notes:**
- The script compares `pension_employee_deduction` against standing orders found in bank_transactions.csv
- If a month shows deduction but no corresponding standing order/bank payment, it's flagged as "FLAG - gap" (potential unlawful deduction / breach of trust)
- Include all 12 months pre-appointment, in reverse chronological order

---

## 9. shareholder_register.csv

Current and historic shareholder register (from Companies House confirmation statement or company records).

**Format:**
```
name,shareholding_pct,class_of_shares,date_appointed,date_resigned,is_current,related_to_director,relationship_type,notes
John Smith,60.0,Ordinary shares,2010-05-01,,Y,Y,spouse,Director and main shareholder
Sarah Smith,40.0,Ordinary shares,2010-05-01,,Y,Y,director,Director and spouse
Michael Johnson,0.0,Ordinary shares,2015-03-15,2023-06-30,N,,former_investor,Sold shares pre-appointment
```

**Fields:**
- `name` (string): Shareholder name (individual or company)
- `shareholding_pct` (number): Shareholding percentage (0–100)
- `class_of_shares` (string): Ordinary, Preference, etc.
- `date_appointed` (string): **YYYY-MM-DD** when shares acquired
- `date_resigned` (string): **YYYY-MM-DD** if shares disposed of (blank if current)
- `is_current` (string): Y/N
- `related_to_director` (string): Y/N
- `relationship_type` (string): spouse, relative, controlled_company, director, investor, etc.
- `notes` (string): Context

**Notes:**
- The script uses this to identify connected parties under s.435 (spouse, relatives, companies controlled by directors)
- Connected party shareholding is cross-checked against transactions in bank_transactions.csv for TUV/preference analysis
- Include both current and historic shareholders (for 2-year/5-year lookback analysis)

---

## 10. director_register.csv

Directors and officers (from Companies House incorporation record and confirmation statements).

**Format:**
```
name,appointment_date,resignation_date,is_current,position,residential_address_country,occupation,disqualified,related_shareholders
John Smith,2010-05-01,,Y,Director,United Kingdom,Business owner,N,Sarah Smith (spouse)
Sarah Smith,2010-05-01,,Y,Director,United Kingdom,Company director,N,John Smith (spouse)
Michael Johnson,2020-01-15,2023-06-30,N,Director,United Kingdom,Finance professional,N,
```

**Fields:**
- `name` (string): Director name
- `appointment_date` (string): **YYYY-MM-DD**
- `resignation_date` (string): **YYYY-MM-DD** (blank if current)
- `is_current` (string): Y/N
- `position` (string): Director, Company secretary, etc.
- `residential_address_country` (string): For connected-party identification
- `occupation` (string): Personal occupation
- `disqualified` (string): Y/N (cross-check against Insolvency Service disqualified directors register)
- `related_shareholders` (string): Names of related shareholders (spouse, relatives)

**Notes:**
- Used in conjunction with shareholder_register.csv to map s.435 connected parties
- Resignation dates help establish who was in control at key decision points (TUV/preference window)

---

## 11. bbl.csv

Bounce Back Loan scheme details (if applicable). Single row per case.

**Format:**
```
lender,drawdown_date,amount,loan_reference,declared_use,actual_use_from_bank_data,use_consistent,repayment_status,amount_repaid,date_of_last_payment,pay_as_you_grow_applied,default_status,lender_write_off,notes
Barclays Bank,2024-04-15,50000,BBL-UK-1234567,Working capital and operational costs,Salaries and supplier payments,Y,Up to date,12500,2024-06-01,N,N,N,Scheme compliant repayment profile
```

**Fields:**
- `lender` (string): BBL lender (Barclays, HSBC, Metro Bank, etc.)
- `drawdown_date` (string): **YYYY-MM-DD**
- `amount` (number): BBL amount drawn
- `loan_reference` (string): Lender's loan reference
- `declared_use` (string): Purpose stated in s.7 declaration (e.g., "Working capital", "Payroll", "Supplier payments")
- `actual_use_from_bank_data` (string): Tracing BBL proceeds through bank statements (what it was actually used for)
- `use_consistent` (string): Y/N — does actual use match declared use?
- `repayment_status` (string): Up to date, In arrears, Pay As You Grow applied, Written off, Defaulted, etc.
- `amount_repaid` (number): Total repaid to date
- `date_of_last_payment` (string): **YYYY-MM-DD** of last repayment
- `pay_as_you_grow_applied` (string): Y/N
- `default_status` (string): Y/N
- `lender_write_off` (string): Y/N (if lender has written off the loan under government guarantee)
- `notes` (string): Compliance context

**Notes:**
- If `use_consistent` is N, this is flagged on the BBL Review tab as "FLAG - possible misuse"
- BBL misuse and director's certification accuracy are high-profile Insolvency Service review areas
- Include only if company received a BBL (leave file blank otherwise)

---

## 12. bank_accounts.csv

Summary of all bank accounts held by the company (used for cash control checks).

**Format:**
```
account_name,account_type,bank,sort_code,account_number,active_post_appointment,balance_at_appointment,interest_bearing,receipts_swept_48hrs,last_transaction_date,notes
Main Business Account,Business current account,HSBC,40-05-22,12345678,N,18500,Y,Y,2024-06-14,Designated estate account
Local Trading Account,Business current account,Barclays,20-00-00,87654321,Y,3200,N,N,2024-06-14,BREACH - still active post-appointment
Director Loan Account,Loan account,Nationwide,07-01-04,55443322,N,0,N,N/A,2024-05-28,Closed pre-appointment
Savings Account (old),Savings account,Santander,09-01-29,99887766,N,0,N,N/A,2020-12-01,Dormant since 2020
```

**Fields:**
- `account_name` (string): Account name/reference
- `account_type` (string): Business current, Savings, Loan, Director loan, etc.
- `bank` (string): Bank name
- `sort_code` (string): Sort code (format: XX-XX-XX)
- `account_number` (string): Account number
- `active_post_appointment` (string): Y/N — is account still receiving transactions post-appointment?
- `balance_at_appointment` (number): Balance at appointment date
- `interest_bearing` (string): Y/N
- `receipts_swept_48hrs` (string): Y/N — are all receipts swept to the designated estate account within 48 hours?
- `last_transaction_date` (string): **YYYY-MM-DD** of last transaction
- `notes` (string): Context (e.g., "BREACH - still active post-appointment", "Designated estate account")

**Notes:**
- Accounts with `active_post_appointment = Y` are flagged as "FLAG - control breach" (SIP 11 breach)
- Non-interest-bearing accounts are flagged for opportunity cost calculation
- Used to populate the Bank Pensions & Cash tab

---

## 13. evidence_log.csv

Tracks which source documents have been received and their dates (maps to the Evidence Log tab).

**Format:**
```
key,document_name,requested_date,received_date,status,notes
statement_of_affairs,Statement of Affairs (signed),2024-06-15,2024-06-20,Received,Director signed copy
filed_accounts,Last 2-3 years' filed accounts,2024-06-15,2024-06-18,Received,From Companies House online
trial_balance,Trial balance at appointment date,2024-06-15,,Outstanding,Requested from accountant
management_accounts,Management accounts (3-6 months pre-appointment),2024-06-15,2024-06-25,Received,From director (unaudited)
bank_statements,Bank statements - all accounts (12 months pre-appointment),2024-06-15,,OVERDUE,Requested 10+ days ago from banks
shareholder_register,Shareholder register (current + historic transfers),2024-06-15,2024-06-22,Received,From Companies House confirmation statement
fixed_assets,Fixed asset register / valuation schedules,2024-06-15,,Outstanding,Requested from director
creditor_claims,Creditor claims register,2024-06-15,,Outstanding,Post-advertisement
payroll,Payroll records (12 months pre-appointment),2024-06-15,2024-06-28,Received,From accountant payroll system
pension_provider,Pension provider correspondence / auto-enrolment schedule,2024-06-15,,Outstanding,Requested from NEST and Standard Life
board_minutes,Board minutes (24 months pre-appointment),2024-06-15,2024-06-21,Received,From company secretary
director_loan_account,Director loan account ledger,2024-06-15,,Outstanding,Requested from accountant
bbl_documentation,Bounce Back Loan agreement and drawdown confirmation,2024-06-15,2024-06-19,Received,From Barclays
ch_charges,Companies House charges register extract,2024-06-15,2024-06-16,Received,From Companies House online
ct600,CT600 returns and HMRC correspondence,2024-06-15,,Outstanding,Requested from accountant and HMRC
leases,Lease agreements (if applicable),2024-06-15,,Outstanding,Requested from landlord
```

**Fields:**
- `key` (string): Internal code (matches CSV filenames: statement_of_affairs, filed_accounts, etc.)
- `document_name` (string): Human-readable document name
- `requested_date` (string): **YYYY-MM-DD** when requested
- `received_date` (string): **YYYY-MM-DD** when received (blank if outstanding)
- `status` (string): Received, Outstanding, OVERDUE, Not applicable, In progress
- `notes` (string): Source or context

**Notes:**
- If `received_date` is blank and `requested_date` is >14 days ago, status is auto-flagged as OVERDUE (red)
- Populated into the Evidence Log tab to track document receipt

---

## Validation Rules

The auto-populator validates all data before populating. Common errors:

| Error | Example | Fix |
|-------|---------|-----|
| Invalid date format | "15/06/2024" | Use **YYYY-MM-DD** (2024-06-15) |
| Currency with symbol | "£50,000" | Use number only (50000) |
| Percentage as number | "15" | Use decimal (0.15) or string "15%" |
| Mixed text/number | "50000 (approx)" | Use number only; put notes in `notes` column |
| Blank vs. zero | (empty cell) | For no value, leave blank; use 0 only for actual zero |
| Case sensitivity | "NEST pension" vs "Nest Pension" | Match exactly to known provider list for pension matching to work |

---

## Example Usage

```bash
# Validate data only
python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --validate-only

# Populate template
python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --output case_CVL_0231_datapack_populated.xlsx

# Specify custom metadata file
python sip2_populate.py --template sip2-investigation-datapack-draft.xlsx \
  --data case_data/ --metadata case_data/metadata.json \
  --output case_CVL_0231_datapack_populated.xlsx
```

---

## Notes for Case Teams

1. **All data is optional.** Missing files result in warnings, not errors. The script populates what it can.

2. **Formulas remain intact.** The script only populates input cells (yellow); all formulas (black cells) recalculate automatically.

3. **Dates and currency formats matter.** Misformatted data will be caught by validation and must be corrected before population.

4. **Data completeness improves analysis.** Even partial data (e.g., 6 months of financials instead of 12) is useful; flagging rates and variance analyses will simply reflect the available data.

5. **Round-trip safe.** Once populated, the datapack can be further edited by the case team (adding notes, revising figures, etc.) without breaking the underlying formula structure.

