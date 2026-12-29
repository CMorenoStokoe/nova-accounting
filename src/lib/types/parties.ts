export interface ShareholderRecord {
  name: string;
  share_class?: string;
  number_of_shares?: number;
  shareholding_pct: number | string;
  voting_rights_pct?: number | string;
  connected_director?: string;
  relationship?: string;
  notes?: string;
}

export interface DirectorRecord {
  name: string;
  appointment_date?: string;
  resignation_date?: string;
  role?: string;
  shares_held_pct?: number | string;
  disqualified?: 'Y' | 'N';
  other_directorships_count?: number;
  notes?: string;
}

export interface ConnectedPartyResult {
  name: string;
  role: 'director' | 'shareholder' | 'relative' | 'connected_company' | string;
  shareholding_pct: number | string;
  s435_connected: 'Y' | 'N';
  relationship_detail?: string;
  total_transactions_value?: number;
  flag: string;
  notes?: string;
}
