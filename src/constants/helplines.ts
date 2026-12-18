export interface HelplineItem {
  id: string;
  name: string;
  category: 
    | 'Emergency'
    | 'Police'
    | 'Ambulance'
    | 'Fire'
    | 'Women Safety'
    | 'Child Safety'
    | 'Mental Health'
    | 'Legal Assistance'
    | 'Cyber Crime'
    | 'Domestic Violence';
  purpose: string;
  number: string;
  telUri: string;
  isEmergency?: boolean;
}

export const EMERGENCY_DIRECT_NUMBERS: HelplineItem[] = [
  {
    id: 'emg-112',
    name: 'National Emergency Number',
    category: 'Emergency',
    purpose: '24x7 All-in-One Emergency Response System across India',
    number: '112',
    telUri: 'tel:112',
    isEmergency: true,
  },
  {
    id: 'emg-100',
    name: 'Police Control Room',
    category: 'Police',
    purpose: 'Immediate Police Emergency Response and Crime Assistance',
    number: '100',
    telUri: 'tel:100',
    isEmergency: true,
  },
  {
    id: 'emg-108',
    name: 'Medical Emergency Ambulance',
    category: 'Ambulance',
    purpose: '24x7 Disaster, Casualty & Medical Emergency Ambulance Response',
    number: '108',
    telUri: 'tel:108',
    isEmergency: true,
  },
  {
    id: 'emg-101',
    name: 'Fire Brigade Response',
    category: 'Fire',
    purpose: '24x7 Fire Rescue & Industrial Safety Emergency',
    number: '101',
    telUri: 'tel:101',
    isEmergency: true,
  },
  {
    id: 'emg-181',
    name: 'Women Helpline',
    category: 'Women Safety',
    purpose: '24x7 Emergency Protection & Distress Helpline for Women',
    number: '181',
    telUri: 'tel:181',
    isEmergency: true,
  },
  {
    id: 'emg-14566',
    name: 'NHAA Toll-Free SOS Hotline',
    category: 'Domestic Violence',
    purpose: 'Integrated Stress, Trauma Triage & Victim Support Hotline',
    number: '14566',
    telUri: 'tel:14566',
    isEmergency: true,
  }
];

export const ALL_HELPLINES: HelplineItem[] = [
  ...EMERGENCY_DIRECT_NUMBERS,
  {
    id: 'hl-ncw-1091',
    name: 'National Commission for Women (NCW)',
    category: 'Women Safety',
    purpose: '24x7 Helpline for Women Facing Violence & Abuse',
    number: '1091',
    telUri: 'tel:1091',
  },
  {
    id: 'hl-child-1098',
    name: 'Childline India',
    category: 'Child Safety',
    purpose: '24x7 Emergency Assistance for Children in Distress',
    number: '1098',
    telUri: 'tel:1098',
  },
  {
    id: 'hl-telemanas-14416',
    name: 'National Tele-MANAS Mental Health',
    category: 'Mental Health',
    purpose: 'Toll-Free 24x7 Crisis Counselling & Psychological Support',
    number: '14416',
    telUri: 'tel:14416',
  },
  {
    id: 'hl-kiran-18005990019',
    name: 'KIRAN Mental Health Rehabilitation',
    category: 'Mental Health',
    purpose: 'Government 24x7 Mental Health & Trauma Rehabilitation',
    number: '1800-599-0019',
    telUri: 'tel:18005990019',
  },
  {
    id: 'hl-nalsa-15100',
    name: 'NALSA Legal Aid Helpline',
    category: 'Legal Assistance',
    purpose: 'Free Legal Representation & Rights Guidance across India',
    number: '15100',
    telUri: 'tel:15100',
  },
  {
    id: 'hl-cyber-1930',
    name: 'National Cyber Crime Helpline',
    category: 'Cyber Crime',
    purpose: 'Reporting Online Fraud, Stalking, Extortion & Financial Cybercrime',
    number: '1930',
    telUri: 'tel:1930',
  },
  {
    id: 'hl-domestic-181',
    name: 'National Domestic Violence Support',
    category: 'Domestic Violence',
    purpose: 'Confidential Domestic Abuse, Legal Protection & Shelter Advisory',
    number: '181',
    telUri: 'tel:181',
  },
];

export const HELPLINE_CATEGORIES = [
  'All',
  'Emergency',
  'Police',
  'Ambulance',
  'Fire',
  'Women Safety',
  'Child Safety',
  'Mental Health',
  'Legal Assistance',
  'Cyber Crime',
  'Domestic Violence',
] as const;
