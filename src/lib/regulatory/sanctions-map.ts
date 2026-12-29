export interface SanctionsRiskItem {
  breachCategory: string;
  regulatorySource: string;
  tierAFine: string;
  tierBFine: string;
  tierCFine: string;
  vendorMitigation: string;
}

export const COMMON_SANCTIONS_RISK_MAP: SanctionsRiskItem[] = [
  {
    breachCategory: 'SIP 2 Investigations Failure',
    regulatorySource: 'SIP 2 (Investigations by Office-Holders)',
    tierAFine: '£7,500 + Reprimand',
    tierBFine: '£5,000 + Warning',
    tierCFine: '£1,500',
    vendorMitigation: 'Systematic 13-source automated review with full audit log and flagged s.238/239 transactions.'
  },
  {
    breachCategory: 'SIP 11 Client Money Handling',
    regulatorySource: 'SIP 11 (Handling of Funds in Insolvency)',
    tierAFine: '£5,000 + Reprimand',
    tierBFine: '£3,000',
    tierCFine: '£1,500',
    vendorMitigation: 'Automated 48-hour sweep checking, account segregation verification, and lost-interest quantification.'
  },
  {
    breachCategory: 'Failure to Realise Assets',
    regulatorySource: 'Insolvency Act 1986 s.234 / s.238',
    tierAFine: '£7,500 + Severe Reprimand',
    tierBFine: '£2,000',
    tierCFine: '£1,500',
    vendorMitigation: 'NBV vs Market Value >20% gap analysis and Late Payment Act 1998 interest quantification.'
  },
  {
    breachCategory: 'Pension Remittance Omission',
    regulatorySource: 'Pensions Act 2004 s.88 / TPR Guidance',
    tierAFine: 'Statutory referral to TPR + Disciplinary action',
    tierBFine: 'Mandatory remediation order',
    tierCFine: 'Warning',
    vendorMitigation: 'Line-by-line payroll deduction vs bank standing order matching; flags untraced employee pension funds.'
  },
  {
    breachCategory: 'BBL Scheme Misuse Omission',
    regulatorySource: 'Company Directors Disqualification Act 1986 s.6; Dear IP 98',
    tierAFine: '£10,000 + Exclusion referral',
    tierBFine: '£5,000',
    tierCFine: '£2,500',
    vendorMitigation: 'Automated declared vs bank use trace; identifies non-business diversion for D-Form reporting.'
  },
  {
    breachCategory: 'SIP 7 Financial Reporting Failure',
    regulatorySource: 'SIP 7 (Preparation of R&P Accounts)',
    tierAFine: '£5,000 + Reprimand',
    tierBFine: '£2,500',
    tierCFine: '£1,000',
    vendorMitigation: 'Deficiency account bridge testing and line-by-line SoA reconciliation.'
  }
];
