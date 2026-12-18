import { CaseFile, AuditLog, SystemHealth } from '../types/case';
import { User } from '../types/auth';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Ananya Sharma (Victim)',
    email: 'public@example.com',
    role: 'PUBLIC',
    phone: '+91 98765 43210',
    createdAt: '2026-08-15T10:00:00Z',
    status: 'ACTIVE',
    lastActive: '2 mins ago'
  },
  {
    id: 'usr-2',
    name: 'Inspector R. K. Verma',
    email: 'officer@nhaa.gov.in',
    officialId: 'OFF-NHAA-7892',
    role: 'OFFICER',
    department: 'NHAA Special Response Unit',
    createdAt: '2025-01-10T09:00:00Z',
    status: 'ACTIVE',
    lastActive: 'Just now'
  },
  {
    id: 'usr-3',
    name: 'Dr. Meera Nair',
    email: 'counsellor@nhaa.gov.in',
    officialId: 'CNS-NHAA-4120',
    role: 'COUNSELLOR',
    department: 'Trauma & Psychological Support Division',
    createdAt: '2025-03-12T11:30:00Z',
    status: 'ACTIVE',
    lastActive: '5 mins ago'
  },
  {
    id: 'usr-4',
    name: 'System Admin (Super User)',
    email: 'admin@nhaa.gov.in',
    officialId: 'ADM-NHAA-0001',
    role: 'ADMIN',
    department: 'National Portal Operations Command',
    createdAt: '2024-11-01T08:00:00Z',
    status: 'ACTIVE',
    lastActive: 'Active now'
  },
  {
    id: 'usr-5',
    name: 'Officer Sunita Rao',
    email: 'sunita.rao@nhaa.gov.in',
    officialId: 'OFF-NHAA-9021',
    role: 'OFFICER',
    department: 'Southern Zone Response Desk',
    createdAt: '2025-06-20T10:15:00Z',
    status: 'ACTIVE',
    lastActive: '1 hour ago'
  },
  {
    id: 'usr-6',
    name: 'Dr. Rajesh Patel',
    email: 'rajesh.patel@nhaa.gov.in',
    officialId: 'CNS-NHAA-3011',
    role: 'COUNSELLOR',
    department: 'Crisis Management & Counselling',
    createdAt: '2025-07-01T08:00:00Z',
    status: 'ACTIVE',
    lastActive: '3 hours ago'
  }
];

export const INITIAL_CASES: CaseFile[] = [
  {
    id: 'NHAA-2026-1023',
    victimId: 'usr-1',
    victimName: 'Ananya S.',
    victimPhone: '+91 98765 43210',
    language: 'Hindi',
    createdAt: '2026-09-07T09:15:00Z',
    updatedAt: '2026-09-07T10:30:00Z',
    status: 'COUNSELLOR_ASSIGNED',
    riskCategory: 'CRITICAL',
    sviScore: 91,
    indicators: {
      fear: 'CRITICAL',
      anxiety: 'HIGH',
      trauma: 'HIGH',
      threat: 'CRITICAL',
      isolation: 'HIGH',
      safetyConcern: 'CRITICAL',
    },
    narrativeText: 'मुझे डर है कि वे वापस आकर मुझे नुकसान पहुंचाएंगे। मैं बिल्कुल सुरक्षित महसूस नहीं कर रही हूँ। वे मुझे लगातार फोन पर धमकियां दे रहे हैं।',
    speechMetrics: {
      speakingRate: 98,
      pausePattern: 'Extended hesitation pauses (3.1s average)',
      pitchVariation: 'Severe voice micro-tremors detected',
      voiceStability: 48,
      speechHesitation: 82,
      durationSeconds: 24,
    },
    assignedOfficerId: 'usr-2',
    assignedOfficerName: 'Inspector R. K. Verma',
    assignedCounsellorId: 'usr-3',
    assignedCounsellorName: 'Dr. Meera Nair',
    sviDetails: {
      sviScore: 91,
      riskCategory: 'CRITICAL',
      indicators: {
        fear: 'CRITICAL',
        anxiety: 'HIGH',
        trauma: 'HIGH',
        threat: 'CRITICAL',
        isolation: 'HIGH',
        safetyConcern: 'CRITICAL',
      },
      confidenceScore: 94.2,
      recommendedServices: [
        { type: 'EMERGENCY', title: 'Emergency SOS Patrol Alert', description: 'Immediate local police dispatch alert', urgency: 'IMMEDIATE' },
        { type: 'COUNSELLING', title: 'Psychological Crisis Counselling', description: 'Assigned to Dr. Meera Nair', urgency: 'IMMEDIATE' },
        { type: 'PROTECTION', title: 'Safe Haven Protection Shelter', description: 'Temporary secure housing evaluation', urgency: 'IMMEDIATE' }
      ],
      aiExplanation: 'Narrative and voice sentiment reveal immediate ongoing threat markers and extreme acute distress. High SVI priority recommended.',
      timestamp: '2026-09-07T09:16:00Z'
    },
    timeline: [
      { id: 't-1', title: 'Complaint & Assessment Submitted', description: 'Multilingual Voice & Text AI Assessment completed by victim.', timestamp: '2026-09-07T09:15:00Z', actor: 'Ananya S.', role: 'PUBLIC', status: 'ASSESSMENT_COMPLETED' },
      { id: 't-2', title: 'Case Flagged CRITICAL (SVI: 91)', description: 'AI Engine triggered high vulnerability triage alert.', timestamp: '2026-09-07T09:16:00Z', actor: 'NHAA AI Engine', role: 'SYSTEM', status: 'ASSESSMENT_COMPLETED' },
      { id: 't-3', title: 'Reviewed by Officer', description: 'Inspector R. K. Verma reviewed indicators and initiated protective response.', timestamp: '2026-09-07T09:45:00Z', actor: 'Inspector R. K. Verma', role: 'OFFICER', status: 'CASE_REVIEWED' },
      { id: 't-4', title: 'Counsellor Assigned', description: 'Dr. Meera Nair assigned for immediate tele-counselling intervention.', timestamp: '2026-09-07T10:30:00Z', actor: 'Inspector R. K. Verma', role: 'OFFICER', status: 'COUNSELLOR_ASSIGNED' }
    ],
    referrals: [
      { id: 'ref-101', caseId: 'NHAA-2026-1023', type: 'COUNSELLING', department: 'Trauma Support', assignedTo: 'Dr. Meera Nair', status: 'IN_PROGRESS', priority: 'CRITICAL', notes: 'Immediate trauma support requested.', createdAt: '2026-09-07T10:30:00Z', updatedAt: '2026-09-07T10:30:00Z' },
      { id: 'ref-102', caseId: 'NHAA-2026-1023', type: 'PROTECTION_SUPPORT', department: 'State Protection Cell', status: 'PENDING', priority: 'CRITICAL', notes: 'Safe housing evaluation needed.', createdAt: '2026-09-07T10:35:00Z', updatedAt: '2026-09-07T10:35:00Z' }
    ],
    sessionNotes: [
      { id: 'sn-1', caseId: 'NHAA-2026-1023', counsellorId: 'usr-3', counsellorName: 'Dr. Meera Nair', date: '2026-09-07T11:00:00Z', summary: 'Initial emergency call established. Victim is in a safe room. Provided grounding techniques for acute panic.', mentalStateObserved: 'Hypervigilant, crying, rapid breathing.', actionPoints: ['Schedule follow-up session today at 16:00', 'Coordinate with Protection Cell for shelter relocation'], nextSessionDate: '2026-09-07T16:00:00Z' }
    ]
  },
  {
    id: 'NHAA-2026-1021',
    victimId: 'usr-99',
    victimName: 'Pooja M.',
    victimPhone: '+91 97112 33445',
    language: 'English',
    createdAt: '2026-09-07T08:30:00Z',
    updatedAt: '2026-09-07T08:45:00Z',
    status: 'CASE_REVIEWED',
    riskCategory: 'HIGH',
    sviScore: 78,
    indicators: {
      fear: 'HIGH',
      anxiety: 'HIGH',
      trauma: 'HIGH',
      threat: 'MODERATE',
      isolation: 'MODERATE',
      safetyConcern: 'HIGH',
    },
    narrativeText: 'I have been receiving stalker messages every night. I cannot sleep or concentrate at work. I feel watched constantly.',
    assignedOfficerId: 'usr-2',
    assignedOfficerName: 'Inspector R. K. Verma',
    sviDetails: {
      sviScore: 78,
      riskCategory: 'HIGH',
      indicators: { fear: 'HIGH', anxiety: 'HIGH', trauma: 'HIGH', threat: 'MODERATE', isolation: 'MODERATE', safetyConcern: 'HIGH' },
      confidenceScore: 89.0,
      recommendedServices: [
        { type: 'LEGAL', title: 'Cyber Stalking Complaint & Legal Representation', description: 'Legal aid for filing cybercrime report', urgency: 'PRIORITY' },
        { type: 'COUNSELLING', title: 'Stress & Anxiety Relief Session', description: 'Scheduled counselling support', urgency: 'PRIORITY' }
      ],
      aiExplanation: 'High anxiety and stalking trauma indicators detected in narrative.',
      timestamp: '2026-09-07T08:31:00Z'
    },
    timeline: [
      { id: 't-10', title: 'Assessment Submitted', description: 'Text assessment filed online.', timestamp: '2026-09-07T08:30:00Z', actor: 'Pooja M.', role: 'PUBLIC', status: 'ASSESSMENT_COMPLETED' },
      { id: 't-11', title: 'Reviewed by Officer', description: 'Triage team assigned cyber cell referral.', timestamp: '2026-09-07T08:45:00Z', actor: 'Inspector R. K. Verma', role: 'OFFICER', status: 'CASE_REVIEWED' }
    ],
    referrals: [
      { id: 'ref-201', caseId: 'NHAA-2026-1021', type: 'LEGAL_AID', department: 'Legal Services Authority', status: 'PENDING', priority: 'HIGH', notes: 'Cyber stalking protection order required.', createdAt: '2026-09-07T08:46:00Z', updatedAt: '2026-09-07T08:46:00Z' }
    ],
    sessionNotes: []
  },
  {
    id: 'NHAA-2026-1019',
    victimId: 'usr-98',
    victimName: 'Suman K.',
    victimPhone: '+91 94567 89012',
    language: 'Bengali',
    createdAt: '2026-09-06T18:20:00Z',
    updatedAt: '2026-09-07T07:10:00Z',
    status: 'SUPPORT_IN_PROGRESS',
    riskCategory: 'MODERATE',
    sviScore: 54,
    indicators: {
      fear: 'MODERATE',
      anxiety: 'HIGH',
      trauma: 'MODERATE',
      threat: 'LOW',
      isolation: 'MODERATE',
      safetyConcern: 'MODERATE',
    },
    narrativeText: 'আমি আমার পারিবারিক পরিস্থিতিতে মানসিকভাবে ভেঙে পড়েছি। আমার কিছু নির্দেশিকা প্রয়োজন।',
    assignedOfficerId: 'usr-5',
    assignedOfficerName: 'Officer Sunita Rao',
    assignedCounsellorId: 'usr-6',
    assignedCounsellorName: 'Dr. Rajesh Patel',
    sviDetails: {
      sviScore: 54,
      riskCategory: 'MODERATE',
      indicators: { fear: 'MODERATE', anxiety: 'HIGH', trauma: 'MODERATE', threat: 'LOW', isolation: 'MODERATE', safetyConcern: 'MODERATE' },
      confidenceScore: 88.5,
      recommendedServices: [
        { type: 'COUNSELLING', title: 'Family Guidance & Tele-Counselling', description: 'Weekly sessions provided', urgency: 'ROUTINE' }
      ],
      aiExplanation: 'Moderate emotional distress without immediate physical threat.',
      timestamp: '2026-09-06T18:21:00Z'
    },
    timeline: [
      { id: 't-20', title: 'Submitted', description: 'Assessment completed.', timestamp: '2026-09-06T18:20:00Z', actor: 'Suman K.', role: 'PUBLIC', status: 'ASSESSMENT_COMPLETED' },
      { id: 't-21', title: 'Counsellor Assigned', description: 'Dr. Rajesh Patel took over case.', timestamp: '2026-09-07T07:10:00Z', actor: 'Officer Sunita Rao', role: 'OFFICER', status: 'SUPPORT_IN_PROGRESS' }
    ],
    referrals: [],
    sessionNotes: [
      { id: 'sn-5', caseId: 'NHAA-2026-1019', counsellorId: 'usr-6', counsellorName: 'Dr. Rajesh Patel', date: '2026-09-07T08:00:00Z', summary: 'Conducted first tele-counselling session. Patient shows good receptivity to coping mechanisms.', mentalStateObserved: 'Calm but anxious.', actionPoints: ['Next session scheduled next week'], nextSessionDate: '2026-09-14T10:00:00Z' }
    ]
  },
  {
    id: 'NHAA-2026-1018',
    victimId: 'usr-97',
    victimName: 'Kavita L.',
    victimPhone: '+91 99887 76655',
    language: 'Marathi',
    createdAt: '2026-09-06T15:00:00Z',
    updatedAt: '2026-09-06T16:00:00Z',
    status: 'RESOLVED',
    riskCategory: 'LOW',
    sviScore: 32,
    indicators: {
      fear: 'LOW',
      anxiety: 'MODERATE',
      trauma: 'LOW',
      threat: 'NONE',
      isolation: 'LOW',
      safetyConcern: 'LOW',
    },
    narrativeText: 'मला योजनेबद्दल आणि कायदेशीर मदतीबद्दल माहिती हवी आहे.',
    assignedOfficerId: 'usr-2',
    assignedOfficerName: 'Inspector R. K. Verma',
    sviDetails: {
      sviScore: 32,
      riskCategory: 'LOW',
      indicators: { fear: 'LOW', anxiety: 'MODERATE', trauma: 'LOW', threat: 'NONE', isolation: 'LOW', safetyConcern: 'LOW' },
      confidenceScore: 92.0,
      recommendedServices: [
        { type: 'LEGAL', title: 'Legal Information Desk', description: 'Information provided', urgency: 'ROUTINE' }
      ],
      aiExplanation: 'Low risk query for legal information.',
      timestamp: '2026-09-06T15:01:00Z'
    },
    timeline: [
      { id: 't-30', title: 'Case Resolved', description: 'Information dispatched to complainant.', timestamp: '2026-09-06T16:00:00Z', actor: 'Inspector R. K. Verma', role: 'OFFICER', status: 'RESOLVED' }
    ],
    referrals: [],
    sessionNotes: []
  },
  {
    id: 'NHAA-2026-1015',
    victimId: 'usr-96',
    victimName: 'Ramesh G.',
    victimPhone: '+91 91234 56789',
    language: 'Tamil',
    createdAt: '2026-09-06T11:45:00Z',
    updatedAt: '2026-09-06T12:30:00Z',
    status: 'COUNSELLOR_ASSIGNED',
    riskCategory: 'CRITICAL',
    sviScore: 88,
    indicators: {
      fear: 'CRITICAL',
      anxiety: 'HIGH',
      trauma: 'CRITICAL',
      threat: 'CRITICAL',
      isolation: 'HIGH',
      safetyConcern: 'CRITICAL',
    },
    narrativeText: 'எனக்கு உடனடியாக பாதுகாப்பு தேவை. என்னை தொடர்ந்து அச்சுறுத்துகிறார்கள்.',
    assignedOfficerId: 'usr-5',
    assignedOfficerName: 'Officer Sunita Rao',
    assignedCounsellorId: 'usr-3',
    assignedCounsellorName: 'Dr. Meera Nair',
    sviDetails: {
      sviScore: 88,
      riskCategory: 'CRITICAL',
      indicators: { fear: 'CRITICAL', anxiety: 'HIGH', trauma: 'CRITICAL', threat: 'CRITICAL', isolation: 'HIGH', safetyConcern: 'CRITICAL' },
      confidenceScore: 95.0,
      recommendedServices: [
        { type: 'EMERGENCY', title: 'Immediate Police Assistance', description: 'Dispatched to location', urgency: 'IMMEDIATE' }
      ],
      aiExplanation: 'High threat keywords detected in Tamil speech prosody.',
      timestamp: '2026-09-06T11:46:00Z'
    },
    timeline: [],
    referrals: [],
    sessionNotes: []
  },
  {
    id: 'NHAA-2026-1012',
    victimId: 'usr-95',
    victimName: 'Deepa V.',
    victimPhone: '+91 93456 78901',
    language: 'Telugu',
    createdAt: '2026-09-05T14:20:00Z',
    updatedAt: '2026-09-05T15:10:00Z',
    status: 'SUPPORT_IN_PROGRESS',
    riskCategory: 'HIGH',
    sviScore: 72,
    indicators: {
      fear: 'HIGH',
      anxiety: 'HIGH',
      trauma: 'MODERATE',
      threat: 'HIGH',
      isolation: 'LOW',
      safetyConcern: 'HIGH',
    },
    narrativeText: 'నన్ను నిరంతరం భయపెడుతున్నారు. రక్షణ కల్పించండి.',
    assignedOfficerId: 'usr-2',
    assignedOfficerName: 'Inspector R. K. Verma',
    assignedCounsellorId: 'usr-6',
    assignedCounsellorName: 'Dr. Rajesh Patel',
    sviDetails: {
      sviScore: 72,
      riskCategory: 'HIGH',
      indicators: { fear: 'HIGH', anxiety: 'HIGH', trauma: 'MODERATE', threat: 'HIGH', isolation: 'LOW', safetyConcern: 'HIGH' },
      confidenceScore: 90.1,
      recommendedServices: [
        { type: 'PROTECTION', title: 'Police Protection Officer Assigned', description: 'Local precinct alert', urgency: 'PRIORITY' }
      ],
      aiExplanation: 'High risk rating due to reported intimidation.',
      timestamp: '2026-09-05T14:21:00Z'
    },
    timeline: [],
    referrals: [],
    sessionNotes: []
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-101',
    timestamp: '2026-09-07T10:30:00Z',
    actorId: 'usr-2',
    actorName: 'Inspector R. K. Verma',
    actorRole: 'OFFICER',
    action: 'ASSIGN_COUNSELLOR',
    details: 'Assigned Dr. Meera Nair to Critical Case #NHAA-2026-1023',
    ipAddress: '10.240.12.89'
  },
  {
    id: 'log-102',
    timestamp: '2026-09-07T09:45:00Z',
    actorId: 'usr-2',
    actorName: 'Inspector R. K. Verma',
    actorRole: 'OFFICER',
    action: 'CASE_REVIEW',
    details: 'Reviewed SVI Score 91 & AI speech indicators for Case #NHAA-2026-1023',
    ipAddress: '10.240.12.89'
  },
  {
    id: 'log-103',
    timestamp: '2026-09-07T09:15:00Z',
    actorId: 'usr-1',
    actorName: 'Ananya S. (Public User)',
    actorRole: 'PUBLIC',
    action: 'ASSESSMENT_COMPLETED',
    details: 'Completed dual Voice & Text assessment. SVI score: 91 (CRITICAL)',
    ipAddress: '157.48.21.104'
  },
  {
    id: 'log-104',
    timestamp: '2026-09-07T08:45:00Z',
    actorId: 'usr-2',
    actorName: 'Inspector R. K. Verma',
    actorRole: 'OFFICER',
    action: 'CREATE_REFERRAL',
    details: 'Created Cyber Stalking Legal Aid Referral for Case #NHAA-2026-1021',
    ipAddress: '10.240.12.89'
  },
  {
    id: 'log-105',
    timestamp: '2026-09-07T08:00:00Z',
    actorId: 'usr-4',
    actorName: 'System Admin',
    actorRole: 'ADMIN',
    action: 'SYSTEM_HEALTH_CHECK',
    details: 'Executed AI Service and Speech Engine diagnostic ping.',
    ipAddress: '10.240.0.1'
  }
];

export const INITIAL_SYSTEM_HEALTH: SystemHealth = {
  aiService: 'OPERATIONAL',
  speechService: 'OPERATIONAL',
  nlpService: 'OPERATIONAL',
  database: 'OPERATIONAL',
  apiGateway: 'OPERATIONAL',
  lastChecked: '2 mins ago'
};
