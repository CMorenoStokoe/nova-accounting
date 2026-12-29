import type { LondonGazetteCrossCheckResult } from './types';

export const MOCK_LONDON_GAZETTE_DATA: LondonGazetteCrossCheckResult = {
  notices: [
    {
      notice_id: 'LG-421098',
      notice_code: '2450',
      notice_type: 'Winding-up Petition',
      publication_date: '2023-04-25',
      petitioner_name: 'HM Revenue & Customs (HMRC Debt Management)',
      petition_date: '2023-04-18',
      court: 'High Court of Justice, Business and Property Courts (Insolvency List)',
      court_reference: 'CR-2023-001928',
      statutory_relevance: 'Commencement of winding-up petition under Insolvency Act 1986 s.124. Activates Section 127 void disposition scrutiny from 2023-04-18 onwards.',
      s127_void_warning: true
    },
    {
      notice_id: 'LG-419820',
      notice_code: '2410',
      notice_type: 'First Gazette Notice for Compulsory Strike-off',
      publication_date: '2023-01-17',
      statutory_relevance: 'Companies House Registrar notice of intention to strike off for overdue accounts. Demonstrates pre-appointment loss of corporate standing.',
      s127_void_warning: false
    },
    {
      notice_id: 'LG-429940',
      notice_code: '2441',
      notice_type: 'Resolution for Winding-up',
      publication_date: '2023-06-20',
      statutory_relevance: 'Statutory advertisement of creditors voluntary liquidation and appointment of J. Smith FIP under Insolvency Rules 2016.',
      s127_void_warning: false
    }
  ],
  hasWindingUpPetition: true,
  petitionDate: '2023-04-18',
  postPetitionDispositionsValue: 64200,
  postPetitionTransactionsCount: 2,
  s127VoidRisk: true,
  findings: [
    {
      severity: 'red',
      title: 'Post-Petition Bank Disbursements Subject to Section 127 Clawback (£64,200)',
      detail: 'HMRC presented a winding-up petition on 2023-04-18 (Gazette Ref LG-421098). Bank records reveal £64,200 was disbursed after this date, including £50,000 paid to director John Henderson on 2023-05-18. Under IA 1986 s.127, post-petition dispositions are void unless validated by court order.',
      actionRequired: 'Issue Section 127 void disposition demand for immediate £50,000 restitution from recipient director.'
    },
    {
      severity: 'amber',
      title: 'Prior Strike-Off Gazette Warning (January 2023)',
      detail: 'Registrar published compulsory strike-off notice on 2023-01-17, corresponding directly with the month balance-sheet insolvency first emerged in company accounts.',
      actionRequired: 'Include in CDDA s.6 director conduct report as evidence of protracted statutory default.'
    }
  ]
};
