import type {
  RawCaseFiles,
  InvestigationSummary,
  FindingItem
} from '../types';
import { identifySoAVariances } from './soa-reconciliation';
import { identifyAssetGaps } from './asset-valuation';
import { mapConnectedParties } from './connected-parties';
import { identifyInsolvencyWindow } from './insolvency-timeline';
import { screenTUVTransactions } from './tuv-screen';
import { screenPensionGaps } from './pension-gaps';
import { screenCashControls } from './cash-controls';
import { screenBBL } from './bbl-review';
import { calculateLatePaymentInterest } from './late-payment-interest';
import { calculatePrescribedPart } from './prescribed-part';
import { SAMPLE_LATE_PAYMENT_DEBTORS } from '../parsers/sample-data';
import { MOCK_COMPANIES_HOUSE_DATA } from '../integrations/companies-house/mock-data';
import { MOCK_LAND_REGISTRY_DATA } from '../integrations/land-registry/mock-data';
import { MOCK_LONDON_GAZETTE_DATA } from '../integrations/london-gazette/mock-data';

export function runFullInvestigation(data: RawCaseFiles): InvestigationSummary {
  const metadata = data.metadata || {
    case_reference: 'CVL-UNKNOWN',
    company_name: 'Unknown Company Ltd',
    office_holder_name: 'Insolvency Practitioner',
    appointment_type: 'CVL',
    appointment_date: new Date().toISOString().split('T')[0],
    jurisdiction: 'E&W'
  };

  // 1. Run all sub-analyses
  const soaResult = identifySoAVariances(data.filedAccounts, data.statementOfAffairs);
  const assetGaps = identifyAssetGaps(data.fixedAssets);
  const connectedParties = mapConnectedParties(
    data.shareholderRegister,
    data.directorRegister,
    {},
    data.bankTransactions
  );
  const insolvencyResult = identifyInsolvencyWindow(
    data.monthlyFinancials,
    metadata.appointment_date
  );

  const connectedNames = connectedParties.map((p) => p.name);
  const tuvFlags = screenTUVTransactions(
    data.bankTransactions,
    metadata.appointment_date,
    connectedNames
  );
  const pensionResult = screenPensionGaps(data.payroll, data.bankTransactions);
  const cashResult = screenCashControls(data.bankAccounts);
  const bblResult = screenBBL(data.bbl, data.bankTransactions);

  // Late payment interest
  const latePaymentResult = calculateLatePaymentInterest(SAMPLE_LATE_PAYMENT_DEBTORS);

  // Prescribed part based on estimated floating charge realisations
  const floatingChargeRealisations = 450000;
  const prescribedPart = calculatePrescribedPart(floatingChargeRealisations);

  // 2. Aggregate findings into Executive Shopping List
  const findings: FindingItem[] = [];
  let totalRecoveries = 0;
  let totalComplianceRisks = 0;

  // Finding 1: SoA Valuation & Deficiency Bridge
  if (soaResult.unexplainedDeficiencyGap > 0) {
    totalComplianceRisks += soaResult.unexplainedDeficiencyGap;
    findings.push({
      id: 'FINDING-SOA-01',
      title: 'Deficiency Account Bridge Unexplained Variance',
      category: 'Credibility Risk',
      priority: 'Amber',
      value_amount: soaResult.unexplainedDeficiencyGap,
      value_display: `£${soaResult.unexplainedDeficiencyGap.toLocaleString()} discrepancy`,
      timeline: 'Review before creditor report (within 30 days)',
      statutory_basis: 'Insolvency Act 1986 s.100; SIP 2 (Investigations)',
      detail: `Variance between filed balance sheet deficiency and Statement of Affairs deficiency totals £${soaResult.unexplainedDeficiencyGap.toLocaleString()}. Unexplained gaps undermine debtor credibility and leave IP exposed to creditor challenge.`,
      action_required: 'Document bridge assumptions and demand line-item reconciliation from former directors.'
    });
  }

  // Finding 2: Asset Valuation Gaps
  const highGaps = assetGaps.filter((g) => g.flag.includes('FLAG'));
  if (highGaps.length > 0) {
    const totalGap = highGaps.reduce((sum, g) => sum + Math.abs(g.gap_amount), 0);
    findings.push({
      id: 'FINDING-ASSET-01',
      title: 'Fixed Asset Valuation Gaps (>20% Discrepancy)',
      category: 'Asset Valuation Risk',
      priority: 'Amber',
      value_amount: totalGap,
      value_display: `£${totalGap.toLocaleString()} variance across ${highGaps.length} assets`,
      timeline: 'Review within 90 days',
      statutory_basis: 'Insolvency Act 1986 s.234 / s.238; SIP 2',
      detail: `${highGaps.length} fixed assets exhibit significant write-down variances between Net Book Value and estimated market liquidation value (e.g., CNC milling machinery and commercial property).`,
      action_required: 'Instruct independent RICS surveyor to verify auction/forced-sale realisability.'
    });
  }

  // Finding 3: Connected-Party TUV / Preference Payments
  const connectedTuv = tuvFlags.filter((t) => t.connected === 'Y');
  if (connectedTuv.length > 0) {
    const totalTuvRecovery = connectedTuv.reduce((sum, t) => sum + t.recovery_potential, 0);
    totalRecoveries += totalTuvRecovery;
    findings.push({
      id: 'FINDING-TUV-01',
      title: 'Connected-Party Preference & TUV Payments',
      category: 'Recovery Opportunity',
      priority: 'Green',
      value_amount: totalTuvRecovery,
      value_display: `£${totalTuvRecovery.toLocaleString()} potential recovery`,
      timeline: '3–6 months (legal advice & letter of claim)',
      statutory_basis: 'Insolvency Act 1986 s.238 / s.239 (Undervalue & Preferences); s.435',
      detail: `Identified ${connectedTuv.length} transactions to connected parties within the statutory lookback window where consideration was deficient (ratios <70%). Presumption of insolvency applies.`,
      action_required: 'Instruct insolvency solicitors to issue formal section 238 / 239 recovery demands.'
    });
  }

  // Finding 4: Pension Contribution Deduction Gap
  if (pensionResult.totalGapAmount > 0) {
    totalComplianceRisks += pensionResult.totalGapAmount;
    findings.push({
      id: 'FINDING-PENS-01',
      title: 'Pension Contribution Deduction Gap (Unremitted Deductions)',
      category: 'Compliance Breach',
      priority: 'Red',
      value_amount: pensionResult.totalGapAmount,
      value_display: `£${pensionResult.totalGapAmount.toLocaleString()} deducted but unremitted`,
      timeline: 'Immediate (TPR notification within 14 days)',
      statutory_basis: 'Pensions Act 2004 s.88; Common Sanctions Guidance Category 3',
      detail: `Payroll records show £${pensionResult.totalGapAmount.toLocaleString()} was deducted from employee salaries for workplace pension contributions over ${pensionResult.breachOfTrustMonthsCount} months, but corresponding bank standing orders are absent. Constitutes prima facie breach of trust.`,
      action_required: 'Issue mandatory notification to The Pensions Regulator (TPR) and submit preferential claim to Redundancy Payments Service.'
    });
  }

  // Finding 5: Local Trading Account Active Post-Appointment
  if (cashResult.unsweptTradingBalance > 0) {
    totalComplianceRisks += cashResult.unsweptTradingBalance;
    findings.push({
      id: 'FINDING-CASH-01',
      title: 'Local Trading Account Active Post-Appointment (SIP 11)',
      category: 'Compliance Breach',
      priority: 'Red',
      value_amount: cashResult.unsweptTradingBalance,
      value_display: `£${cashResult.unsweptTradingBalance.toLocaleString()} unswept receipts`,
      timeline: 'Immediate (within 48 hours)',
      statutory_basis: 'SIP 11 (Handling of Funds in Insolvency); Insolvency Service Sanctions Guidance',
      detail: `Local trading account remained active post-appointment with £${cashResult.unsweptTradingBalance.toLocaleString()} in unswept receipts, breaching client money segregation and mandatory 48-hour sweep rules.`,
      action_required: 'Formally close pre-appointment trading account and sweep all estate balances into segregated estate account.'
    });
  }

  // Finding 6: Non-Interest Bearing Account Hold
  if (cashResult.estimatedLostInterest > 0) {
    findings.push({
      id: 'FINDING-CASH-02',
      title: 'Estate Funds in Non-Interest-Bearing Account',
      category: 'Missed Opportunity',
      priority: 'Amber',
      value_amount: cashResult.estimatedLostInterest,
      value_display: `~£${cashResult.estimatedLostInterest.toLocaleString()} lost interest estimate`,
      timeline: 'Immediate protocol change',
      statutory_basis: 'SIP 11 Paragraph 9; Insolvency Regulations 1994',
      detail: `Significant estate funds held in non-interest-bearing facility over anticipated 18-month liquidation period, depriving unsecured creditors of investment return at prevailing base rates.`,
      action_required: 'Transfer balance to approved interest-bearing Insolvency Service Account or designated treasury account.'
    });
  }

  // Finding 7: Late Payment of Commercial Debts Statutory Interest
  if (latePaymentResult.grand_total_claim > 0) {
    totalRecoveries += latePaymentResult.grand_total_claim;
    findings.push({
      id: 'FINDING-LATEPAY-01',
      title: 'Statutory Interest on Late-Paid Invoices (Late Payment Act 1998)',
      category: 'Recovery Opportunity',
      priority: 'Green',
      value_amount: latePaymentResult.grand_total_claim,
      value_display: `£${latePaymentResult.grand_total_claim.toLocaleString()} potential statutory recovery`,
      timeline: '6–12 months (debtor collection cycle)',
      statutory_basis: 'Late Payment of Commercial Debts (Interest) Act 1998 (8% + BoE base rate); SIP 2',
      detail: `Quantified £${latePaymentResult.grand_total_claim.toLocaleString()} across ${latePaymentResult.debtor_count} major trade debtors who routinely breached 30-day payment terms during 12 months pre-appointment. Statutory interest and fixed compensation entitlement.`,
      action_required: 'Draft formal Late Payment Act demand letters and instruct debt recovery specialists to pursue statutory claims.'
    });
  }

  // Finding 8: Prescribed Part Allocation
  if (prescribedPart.amountAvailableToUnsecuredCreditors > 0) {
    totalRecoveries += prescribedPart.amountAvailableToUnsecuredCreditors;
    findings.push({
      id: 'FINDING-PRESCRIBED-01',
      title: 'Prescribed Part Fund for Unsecured Creditors',
      category: 'Recovery Opportunity',
      priority: 'Green',
      value_amount: prescribedPart.amountAvailableToUnsecuredCreditors,
      value_display: `£${prescribedPart.amountAvailableToUnsecuredCreditors.toLocaleString()} ring-fenced for unsecured creditors`,
      timeline: '12 months (statutory dividend distribution)',
      statutory_basis: 'Insolvency Act 1986 s.176A; Insolvency Rules 2016',
      detail: `Estimated floating charge net realisations of £${floatingChargeRealisations.toLocaleString()} yield a calculated s.176A prescribed part ring-fence of £${prescribedPart.amountAvailableToUnsecuredCreditors.toLocaleString()} (50% on first £10k, 20% on balance) for unsecured dividend distribution.`,
      action_required: 'Confirm priority ranking of charges with Companies House register and ring-fence funds.'
    });
  }

  // Finding 9: Bounce Back Loan (BBL) Review
  if (bblResult && bblResult.consistent === 'N') {
    totalComplianceRisks += bblResult.misuse_amount_est || bblResult.amount;
    findings.push({
      id: 'FINDING-BBL-01',
      title: 'Bounce Back Loan (BBL) Use-of-Funds Misuse',
      category: 'Director Conduct Risk',
      priority: 'Red',
      value_amount: bblResult.misuse_amount_est || bblResult.amount,
      value_display: `£${(bblResult.misuse_amount_est || bblResult.amount).toLocaleString()} diverted from business purposes`,
      timeline: 'Within 60 days (Director Conduct Reporting)',
      statutory_basis: 'Company Directors Disqualification Act 1986 s.6; Insolvency Service BBL Guidance',
      detail: `BBL funds of £${bblResult.amount.toLocaleString()} obtained for '${bblResult.declared_use}' were traced via bank statements to non-business diversion: '${bblResult.actual_use}'.`,
      action_required: 'Submit formal D-Form report to Insolvency Service and assess personal restitution claim against director.'
    });
  }

  // Finding 10: London Gazette Winding-Up Petition & Section 127 Void Dispositions
  if (MOCK_LONDON_GAZETTE_DATA.s127VoidRisk && MOCK_LONDON_GAZETTE_DATA.postPetitionDispositionsValue > 0) {
    totalRecoveries += MOCK_LONDON_GAZETTE_DATA.postPetitionDispositionsValue;
    findings.push({
      id: 'FINDING-GAZETTE-01',
      title: 'Post-Petition Bank Disbursements Void Under Section 127',
      category: 'Recovery Opportunity',
      priority: 'Red',
      value_amount: MOCK_LONDON_GAZETTE_DATA.postPetitionDispositionsValue,
      value_display: `£${MOCK_LONDON_GAZETTE_DATA.postPetitionDispositionsValue.toLocaleString()} void disposition clawback`,
      timeline: 'Immediate (7-day statutory restitution demand)',
      statutory_basis: 'Insolvency Act 1986 s.127; London Gazette Notice LG-421098',
      detail: `HMRC presented a winding-up petition on 2023-04-18 (Gazette Ref LG-421098). Bank records reveal £${MOCK_LONDON_GAZETTE_DATA.postPetitionDispositionsValue.toLocaleString()} was disbursed post-petition without court validation order, including £50,000 paid to director John Henderson on 2023-05-18. Under IA 1986 s.127, all post-petition dispositions are void ab initio.`,
      action_required: 'Issue immediate 7-day demand for £50,000 restitution from recipient director under threat of summary proceedings, and pursue recovery of remaining £14,200.'
    });
  }

  // Finding 11: Land Registry Cross-Check: Capital Improvements on Director Personal Land
  const landDiscrepancy = MOCK_LAND_REGISTRY_DATA.titles.find((t) => t.status_flag.includes('FLAG'));
  if (landDiscrepancy) {
    const improvementVal = 45000;
    totalRecoveries += improvementVal;
    findings.push({
      id: 'FINDING-LANDREG-01',
      title: 'Director Personal Property Improved with Company Funds (Title WM992144)',
      category: 'Recovery Opportunity',
      priority: 'Green',
      value_amount: improvementVal,
      value_display: `£${improvementVal.toLocaleString()} potential s.238 recovery`,
      timeline: '3–6 months (Letter of claim / equitable charge)',
      statutory_basis: 'Insolvency Act 1986 s.238 (Transactions at Undervalue) / Unjust Enrichment',
      detail: `Land Registry cross-check uncovered £${improvementVal.toLocaleString()} of company capital improvements (storage yard and gantry) expended on Title WM992144, which is registered to directors John & Sarah Henderson personally. These capital improvements were written down to £0 in the Statement of Affairs, representing an actionable asset transfer at undervalue and unjust enrichment of the directors.`,
      action_required: 'Instruct solicitors to issue formal letter of claim under IA 1986 s.238 seeking £45,000 reimbursement or registering an equitable charge over Title WM992144.'
    });
  }

  // Finding 12: Companies House Cross-Check: Phoenix Entity / Section 216 Restriction Risk
  const phoenixFlag = MOCK_COMPANIES_HOUSE_DATA.crossCheckFlags.find((f) => f.severity === 'red');
  if (phoenixFlag) {
    findings.push({
      id: 'FINDING-CH-01',
      title: 'Successor / Phoenix Vehicle Risk (APEX PRECISION TOOLS LTD)',
      category: 'Director Conduct Risk',
      priority: 'Red',
      value_amount: 0,
      value_display: 'High Phoenix & s.216 Risk',
      timeline: 'Within 60 days (CDDA reporting & asset questionnaire)',
      statutory_basis: 'Insolvency Act 1986 s.216 / s.217 (Prohibited Names); CDDA 1986 s.6; SIP 13',
      detail: 'Companies House cross-check revealed director John Henderson incorporated APEX PRECISION TOOLS LTD (14820194) on 2023-02-10 (4 months pre-appointment) with identical business purpose and trading address. High risk of prohibited name reuse (IA 1986 s.216), customer diversion, and uncompensated goodwill/tooling transfer.',
      action_required: 'Serve statutory asset migration questionnaire on director, warn of personal liability under IA 1986 s.217, and report conduct to the Insolvency Service.'
    });
  }

  return {
    case_reference: metadata.case_reference,
    company_name: metadata.company_name,
    office_holder: metadata.office_holder_name,
    appointment_date: metadata.appointment_date,
    appointment_type: metadata.appointment_type,
    jurisdiction: metadata.jurisdiction,
    total_recoveries_identified: totalRecoveries,
    total_compliance_risks_exposure: totalComplianceRisks,
    findings,
    insolvency_window: {
      month_index: insolvencyResult.insolvencyMonthIndex,
      month_name: insolvencyResult.insolvencyMonthName,
      trading_on_months: insolvencyResult.tradingOnMonths
    },
    metrics: {
      soa_variances_count: soaResult.variances.filter((v) => v.flag.includes('FLAG')).length,
      asset_gaps_count: highGaps.length,
      connected_parties_count: connectedParties.filter((p) => p.s435_connected === 'Y').length,
      tuv_flags_count: tuvFlags.length,
      pension_gaps_count: pensionResult.breachOfTrustMonthsCount,
      cash_control_breaches_count: cashResult.totalBreachesCount,
      bbl_misuse_flag: bblResult?.consistent === 'N',
      late_payment_interest_total: latePaymentResult.grand_total_claim,
      land_registry_discrepancies_count: MOCK_LAND_REGISTRY_DATA.titles.filter((t) => t.status_flag.includes('FLAG')).length,
      s127_void_dispositions_count: MOCK_LONDON_GAZETTE_DATA.postPetitionTransactionsCount,
      phoenix_entity_count: 1
    }
  };
}
