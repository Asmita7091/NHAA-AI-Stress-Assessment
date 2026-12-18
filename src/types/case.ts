import { RiskCategory, StressIndicators, SVIResult, SpeechMetrics } from './ai';

export type CaseStatus = 
  | 'NEW'
  | 'ASSESSMENT_COMPLETED'
  | 'CASE_REVIEWED'
  | 'COUNSELLOR_ASSIGNED'
  | 'SUPPORT_IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED';

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  role: string;
  status: CaseStatus;
}

export type SupportType = 'COUNSELLING' | 'LEGAL_AID' | 'MEDICAL_SUPPORT' | 'POLICE_INTERVENTION' | 'PROTECTION_SUPPORT' | 'EMERGENCY_SUPPORT';

export interface Referral {
  id: string;
  caseId: string;
  type: SupportType;
  department: string;
  assignedTo?: string;
  status: 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED';
  priority: RiskCategory;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionNote {
  id: string;
  caseId: string;
  counsellorId: string;
  counsellorName: string;
  date: string;
  summary: string;
  mentalStateObserved: string;
  actionPoints: string[];
  nextSessionDate?: string;
}

export interface CaseFile {
  id: string; // e.g. NHAA-2026-1023
  victimId: string;
  victimName: string; // Anonymous or initials for privacy if required
  victimPhone?: string;
  language: string;
  createdAt: string;
  updatedAt: string;
  status: CaseStatus;
  riskCategory: RiskCategory;
  sviScore: number;
  indicators: StressIndicators;
  narrativeText?: string;
  voiceAudioUrl?: string;
  speechMetrics?: SpeechMetrics;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  assignedCounsellorId?: string;
  assignedCounsellorName?: string;
  sviDetails: SVIResult;
  timeline: TimelineEvent[];
  referrals: Referral[];
  sessionNotes: SessionNote[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  ipAddress: string;
}

export interface SystemHealth {
  aiService: 'OPERATIONAL' | 'WARNING' | 'DOWN';
  speechService: 'OPERATIONAL' | 'WARNING' | 'DOWN';
  nlpService: 'OPERATIONAL' | 'WARNING' | 'DOWN';
  database: 'OPERATIONAL' | 'WARNING' | 'DOWN';
  apiGateway: 'OPERATIONAL' | 'WARNING' | 'DOWN';
  lastChecked: string;
}
