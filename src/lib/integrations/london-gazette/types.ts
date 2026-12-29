export type GazetteNoticeType =
  | 'Winding-up Petition'
  | 'Appointment of Liquidator'
  | 'Resolution for Winding-up'
  | 'Notice to Creditors'
  | 'First Gazette Notice for Compulsory Strike-off';

export interface GazetteNotice {
  notice_id: string;
  notice_code: string;
  notice_type: GazetteNoticeType;
  publication_date: string; // YYYY-MM-DD
  petitioner_name?: string;
  petition_date?: string; // YYYY-MM-DD
  court?: string;
  court_reference?: string;
  statutory_relevance: string;
  s127_void_warning: boolean;
}

export interface LondonGazetteCrossCheckResult {
  notices: GazetteNotice[];
  hasWindingUpPetition: boolean;
  petitionDate?: string;
  postPetitionDispositionsValue: number;
  postPetitionTransactionsCount: number;
  s127VoidRisk: boolean;
  findings: Array<{
    severity: 'red' | 'amber' | 'green';
    title: string;
    detail: string;
    actionRequired: string;
  }>;
}
