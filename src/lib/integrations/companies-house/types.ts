export interface CompanyProfile {
  company_number: string;
  company_name: string;
  company_status: 'active' | 'liquidation' | 'receivership' | 'administration' | 'dissolved' | string;
  type: string;
  date_of_creation: string;
  jurisdiction: string;
  registered_office_address: string;
  sic_codes: string[];
  accounts: {
    next_due: string;
    overdue: boolean;
    last_accounts_made_up_to: string;
    last_accounts_type: string;
  };
  confirmation_statement: {
    next_due: string;
    overdue: boolean;
    last_made_up_to: string;
  };
  has_insolvency_history: boolean;
  has_charges: boolean;
}

export interface ConnectedDirectorship {
  company_name: string;
  company_number: string;
  role: string;
  status: string;
  appointed_on: string;
  resigned_on?: string;
}

export interface CompanyOfficer {
  name: string;
  officer_role: string;
  appointed_on: string;
  resigned_on?: string;
  nationality?: string;
  occupation?: string;
  is_disqualified: boolean;
  disqualification_details?: string;
  other_appointments_count: number;
  connected_companies: ConnectedDirectorship[];
}

export interface PersonWithSignificantControl {
  name: string;
  kind: string;
  notified_on: string;
  nature_of_control: string[];
  ownership_percentage?: string;
  voting_rights_percentage?: string;
}

export interface CompanyCharge {
  charge_code: string;
  charge_number: number;
  created_on: string;
  delivered_on: string;
  status: 'outstanding' | 'fully-satisfied' | 'part-satisfied';
  persons_entitled: string[];
  classification: string; // e.g. "Floating Charge over entire undertaking" or "Legal Mortgage over Freehold"
  assets_covered: string;
  is_qualifying_floating_charge: boolean;
}

export interface CompaniesHouseCrossCheckResult {
  profile: CompanyProfile;
  officers: CompanyOfficer[];
  pscs: PersonWithSignificantControl[];
  charges: CompanyCharge[];
  crossCheckFlags: Array<{
    severity: 'red' | 'amber' | 'green';
    category: string;
    title: string;
    detail: string;
  }>;
}
