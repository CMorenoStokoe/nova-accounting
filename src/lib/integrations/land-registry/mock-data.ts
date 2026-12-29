import type { LandRegistryCrossCheckResult } from './types';

export const MOCK_LAND_REGISTRY_DATA: LandRegistryCrossCheckResult = {
  titles: [
    {
      title_number: 'WM849201',
      property_description: 'Unit 4 Riverside Industrial Park, Mill Lane, Birmingham, B11 2AZ',
      tenure: 'Freehold',
      registered_proprietor: 'APEX PRECISION ENGINEERING LTD',
      proprietor_address: 'Unit 4 Riverside Industrial Park, Mill Lane, Birmingham, B11 2AZ',
      date_proprietor_registered: '2015-06-01',
      price_paid_amount: 720000,
      price_paid_date: '2015-06-01',
      matches_fixed_asset_register: true,
      registered_charges: [
        {
          charge_date: '2015-06-15',
          charge_owner: 'Barclays Bank UK PLC',
          charge_type: 'Legal Charge (First Mortgage)',
          is_satisfied: false,
          notes: 'Outstanding loan balance estimated at £350,000'
        },
        {
          charge_date: '2017-11-23',
          charge_owner: 'Barclays Bank UK PLC',
          charge_type: 'Debenture (Floating Charge)',
          is_satisfied: false,
          notes: 'Qualifying Floating Charge over all property'
        }
      ],
      cross_check_note: 'Matches Fixed Asset Register item FA-001. Freehold ownership verified. Estimated net equity to estate: ~£230,000 after mortgage redemption.',
      status_flag: 'Verified Owner'
    },
    {
      title_number: 'WM992144',
      property_description: 'Hardstanding Storage Yard & Gantry, Land Adj Unit 4 Riverside Park, Birmingham, B11 2AZ',
      tenure: 'Freehold',
      registered_proprietor: 'John William HENDERSON & Sarah Louise HENDERSON',
      proprietor_address: '14 Meadowcroft Lane, Solihull, B91 3TA',
      date_proprietor_registered: '2019-03-15',
      price_paid_amount: 140000,
      price_paid_date: '2019-03-15',
      matches_fixed_asset_register: false,
      registered_charges: [],
      cross_check_note: 'DISCREPANCY UNCOVERED: Company spent £45,000 on leasehold yard improvements and crane gantry (shown in filed accounts as "Fixed assets - other") on land registered in directors\' personal names, which was then written down to £0 in the Statement of Affairs. Represents an actionable s.238 TUV / unjust enrichment claim against directors.',
      status_flag: 'FLAG - Ownership Discrepancy'
    }
  ],
  totalPropertiesCount: 2,
  unencumberedEquityEst: 230000,
  findings: [
    {
      severity: 'green',
      title: 'Freehold Workshop Ownership Verified (WM849201)',
      detail: 'Land Registry title confirms company is registered sole freehold proprietor of Unit 4. Fixed asset carrying value (£580k-£650k) is validly held by the company.',
      recoveryAction: 'Proceed with RICS commercial property marketing; redeem £350k legal charge with Barclays Bank; surplus net proceeds (~£230k) flow to liquidation estate.'
    },
    {
      severity: 'red',
      title: 'Director Personal Property Improved with £45,000 Company Funds (WM992144)',
      detail: 'Land Registry search reveals storage yard used by company is registered to directors personally. £45,000 of company capital improvements were written down to zero in SoA. Uncovered asset enhancement to director personal balance sheet.',
      recoveryAction: 'Instruct solicitors to issue formal demand under Insolvency Act 1986 s.238 (Transaction at Undervalue) or seek equitable charge over Title WM992144.'
    }
  ]
};
