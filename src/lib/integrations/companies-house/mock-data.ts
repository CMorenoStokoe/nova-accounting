import type { CompaniesHouseCrossCheckResult } from './types';

export const MOCK_COMPANIES_HOUSE_DATA: CompaniesHouseCrossCheckResult = {
  profile: {
    company_number: '09124851',
    company_name: 'APEX PRECISION ENGINEERING LTD',
    company_status: 'liquidation',
    type: 'ltd',
    date_of_creation: '2014-04-01',
    jurisdiction: 'england-wales',
    registered_office_address: 'Unit 4 Riverside Industrial Park, Mill Lane, Birmingham, B11 2AZ',
    sic_codes: ['25620 - Machining', '25990 - Manufacture of other fabricated metal products'],
    accounts: {
      next_due: '2024-09-30',
      overdue: true,
      last_accounts_made_up_to: '2022-12-31',
      last_accounts_type: 'total-exemption-small'
    },
    confirmation_statement: {
      next_due: '2023-04-15',
      overdue: true,
      last_made_up_to: '2022-04-01'
    },
    has_insolvency_history: true,
    has_charges: true
  },
  officers: [
    {
      name: 'HENDERSON, John William',
      officer_role: 'director',
      appointed_on: '2014-04-01',
      nationality: 'British',
      occupation: 'Precision Engineer',
      is_disqualified: false,
      other_appointments_count: 3,
      connected_companies: [
        {
          company_name: 'HENDERSON ENGINEERING HOLDINGS LTD',
          company_number: '11482910',
          role: 'director',
          status: 'active',
          appointed_on: '2018-07-25'
        },
        {
          company_name: 'APEX PRECISION TOOLS LTD',
          company_number: '14820194',
          role: 'director',
          status: 'active',
          appointed_on: '2023-02-10' // Incorporated 4 months before CVL!
        }
      ]
    },
    {
      name: 'ROBERTS, Mark Anthony',
      officer_role: 'director',
      appointed_on: '2018-09-15',
      nationality: 'British',
      occupation: 'Technical Director',
      is_disqualified: false,
      other_appointments_count: 1,
      connected_companies: []
    }
  ],
  pscs: [
    {
      name: 'Mr John William Henderson',
      kind: 'individual-person-with-significant-control',
      notified_on: '2016-04-06',
      nature_of_control: [
        'ownership-of-shares-50-to-75-percent',
        'voting-rights-50-to-75-percent',
        'right-to-appoint-and-remove-directors'
      ],
      ownership_percentage: '60.0%',
      voting_rights_percentage: '60.0%'
    },
    {
      name: 'Mrs Sarah Louise Henderson',
      kind: 'individual-person-with-significant-control',
      notified_on: '2016-04-06',
      nature_of_control: [
        'ownership-of-shares-25-to-50-percent',
        'voting-rights-25-to-50-percent'
      ],
      ownership_percentage: '25.0%',
      voting_rights_percentage: '25.0%'
    }
  ],
  charges: [
    {
      charge_code: '091248510001',
      charge_number: 1,
      created_on: '2015-06-12',
      delivered_on: '2015-06-15',
      status: 'outstanding',
      persons_entitled: ['Barclays Bank UK PLC'],
      classification: 'Legal Mortgage over Freehold Workshop Unit 4 Riverside Park (Title WM849201)',
      assets_covered: 'Specific fixed charge over freehold premises and buildings',
      is_qualifying_floating_charge: false
    },
    {
      charge_code: '091248510002',
      charge_number: 2,
      created_on: '2017-11-20',
      delivered_on: '2017-11-23',
      status: 'outstanding',
      persons_entitled: ['Barclays Bank UK PLC'],
      classification: 'Qualifying Floating Charge over all undertaking and property',
      assets_covered: 'All present and future property and undertaking of the company',
      is_qualifying_floating_charge: true
    }
  ],
  crossCheckFlags: [
    {
      severity: 'red',
      category: 'Connected Entity / Phoenix Risk',
      title: 'Active New Entity Incorporated 4 Months Pre-Appointment',
      detail: 'Director John Henderson incorporated APEX PRECISION TOOLS LTD (14820194) on 2023-02-10 with identical business purpose. High risk of prohibited name reuse (Insolvency Act 1986 s.216) and customer/asset diversion.'
    },
    {
      severity: 'amber',
      category: 'Statutory Filing Default',
      title: 'Accounts & Confirmation Statement Overdue at Appointment',
      detail: 'Statutory filings were overdue at Companies House prior to liquidation. Substantial penalty exposure and evidence of pre-appointment governance collapse.'
    },
    {
      severity: 'green',
      category: 'Charge Registry Verification',
      title: 'Qualifying Floating Charge (QFCH) Confirmed Valid',
      detail: 'Barclays Bank UK PLC floating charge verified registered within 21-day statutory window (IA 1986 s.859A). Entitled to floating charge distribution after s.176A Prescribed Part deduction.'
    }
  ]
};
