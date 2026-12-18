export interface CounsellingRequest {
  id: string;
  userId: string;
  userName: string;
  language: string;
  communicationMode: 'chat' | 'voice' | 'callback';
  reason: string;
  preferredTime: 'now' | 'later';
  scheduledTime?: string;
  status: 'WAITING' | 'ACCEPTED' | 'IN_SESSION' | 'COMPLETED' | 'CANCELLED';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
  assignedCounsellorId?: string;
  assignedCounsellorName?: string;
  sviScore?: number;
  emotion?: string;
  notes?: string;
  followup?: {
    date: string;
    time: string;
    type: string;
    notes: string;
  };
  escalated?: boolean;
  escalationReason?: string;
}

export interface AvailableCounsellor {
  id: string;
  name: string;
  languages: string[];
  specialization: string;
  status: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  avatar?: string;
}

const STORAGE_KEY = 'nhaa_counselling_requests';

const INITIAL_COUNSELLORS: AvailableCounsellor[] = [
  {
    id: 'COUNS-101',
    name: 'Counsellor A (Dr. Meera Nair)',
    languages: ['Hindi', 'English'],
    specialization: 'Emotional Support & Trauma',
    status: 'AVAILABLE',
  },
  {
    id: 'COUNS-102',
    name: 'Counsellor B (Rajesh Sharma)',
    languages: ['Bengali', 'English', 'Hindi'],
    specialization: 'Crisis Intervention & Safety',
    status: 'AVAILABLE',
  },
  {
    id: 'COUNS-103',
    name: 'Counsellor C (Priya Sundaram)',
    languages: ['Tamil', 'Hindi', 'English'],
    specialization: 'Psychological First Aid',
    status: 'AVAILABLE',
  },
];

const MOCK_REQUESTS: CounsellingRequest[] = [
  {
    id: 'REQ-2026-1024',
    userId: 'VIC-1024',
    userName: 'Anonymous Victim 1024',
    language: 'Hindi',
    communicationMode: 'voice',
    reason: 'Emotional Distress',
    preferredTime: 'now',
    status: 'WAITING',
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    sviScore: 82,
    emotion: 'Distress',
  },
  {
    id: 'REQ-2026-1031',
    userId: 'VIC-1031',
    userName: 'Anonymous Victim 1031',
    language: 'Bengali',
    communicationMode: 'chat',
    reason: 'Fear / Anxiety',
    preferredTime: 'now',
    status: 'WAITING',
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    sviScore: 67,
    emotion: 'Fear',
  },
  {
    id: 'REQ-2026-1045',
    userId: 'VIC-1045',
    userName: 'Anonymous Victim 1045',
    language: 'English',
    communicationMode: 'callback',
    reason: 'Safety Concern',
    preferredTime: 'later',
    scheduledTime: 'Today, 4:00 PM',
    status: 'WAITING',
    priority: 'LOW',
    createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
    sviScore: 41,
    emotion: 'Neutral',
  },
];

class CounsellingStore {
  private requests: CounsellingRequest[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        this.requests = JSON.parse(saved);
      } else {
        this.requests = MOCK_REQUESTS;
        this.saveToStorage();
      }
    } catch {
      this.requests = MOCK_REQUESTS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.requests));
    } catch (e) {
      console.error('Failed to save counselling requests', e);
    }
  }

  public getRequests(): CounsellingRequest[] {
    return [...this.requests];
  }

  public getRequestById(id: string): CounsellingRequest | undefined {
    return this.requests.find((r) => r.id === id);
  }

  public getAvailableCounsellors(): AvailableCounsellor[] {
    return INITIAL_COUNSELLORS;
  }

  public createRequest(data: Omit<CounsellingRequest, 'id' | 'createdAt' | 'status' | 'priority'>): CounsellingRequest {
    const newReq: CounsellingRequest = {
      ...data,
      id: `REQ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'WAITING',
      priority: data.reason.includes('Safety') || data.reason.includes('Distress') ? 'HIGH' : 'MEDIUM',
      sviScore: Math.floor(65 + Math.random() * 25),
      emotion: data.reason.includes('Fear') ? 'Fear' : 'Distress',
    };
    this.requests.unshift(newReq);
    this.saveToStorage();
    return newReq;
  }

  public acceptRequest(id: string, counsellorName: string = 'Dr. Meera Nair'): CounsellingRequest | null {
    const req = this.requests.find((r) => r.id === id);
    if (req) {
      req.status = 'IN_SESSION';
      req.assignedCounsellorName = counsellorName;
      req.assignedCounsellorId = 'COUNS-101';
      this.saveToStorage();
      return req;
    }
    return null;
  }

  public updateNotes(id: string, notes: string): void {
    const req = this.requests.find((r) => r.id === id);
    if (req) {
      req.notes = notes;
      this.saveToStorage();
    }
  }

  public scheduleFollowup(id: string, followupData: CounsellingRequest['followup']): void {
    const req = this.requests.find((r) => r.id === id);
    if (req) {
      req.followup = followupData;
      this.saveToStorage();
    }
  }

  public escalateRequest(id: string, reason: string): void {
    const req = this.requests.find((r) => r.id === id);
    if (req) {
      req.escalated = true;
      req.escalationReason = reason;
      req.priority = 'HIGH';
      this.saveToStorage();
    }
  }
}

export const counsellingStore = new CounsellingStore();
