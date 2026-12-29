export interface RegisteredCharge {
  charge_date: string;
  charge_owner: string;
  charge_type: string;
  is_satisfied: boolean;
  notes?: string;
}

export interface LandRegistryTitle {
  title_number: string;
  property_description: string;
  tenure: 'Freehold' | 'Leasehold';
  registered_proprietor: string;
  proprietor_address: string;
  date_proprietor_registered: string;
  price_paid_amount?: number;
  price_paid_date?: string;
  matches_fixed_asset_register: boolean;
  registered_charges: RegisteredCharge[];
  cross_check_note: string;
  status_flag: 'Verified Owner' | 'FLAG - Ownership Discrepancy' | 'FLAG - Connected Transfer';
}

export interface LandRegistryCrossCheckResult {
  titles: LandRegistryTitle[];
  totalPropertiesCount: number;
  unencumberedEquityEst: number;
  findings: Array<{
    severity: 'red' | 'amber' | 'green';
    title: string;
    detail: string;
    recoveryAction: string;
  }>;
}
