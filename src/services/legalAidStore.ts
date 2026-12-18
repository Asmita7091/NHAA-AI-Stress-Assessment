export interface LegalRequest {
  id: string;
  serviceRequested: string;
  dateSubmitted: string;
  status: 'Submitted' | 'Under Review' | 'Assistance Assigned' | 'In Progress' | 'Completed';
  preferredLanguage: string;
  communicationMode?: 'Chat' | 'Voice' | 'Video';
  assignedSupportPerson?: string;
  nextStep: string;
  details?: string;
}

export interface DocumentCheckitem {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'Ready' | 'Pending';
}

const STORAGE_KEY = 'nhaa_legal_requests';
const DOC_STORAGE_KEY = 'nhaa_legal_docs';

const INITIAL_REQUESTS: LegalRequest[] = [
  {
    id: 'LEG-2026-4812',
    serviceRequested: 'Protection Order Assistance',
    dateSubmitted: '2026-09-15',
    status: 'Assistance Assigned',
    preferredLanguage: 'Hindi',
    communicationMode: 'Voice',
    assignedSupportPerson: 'Legal Aid Officer #104',
    nextStep: 'Initial phone consultation scheduled for tomorrow 11:00 AM.',
    details: 'Application for interim protection order under Section 18.',
  },
  {
    id: 'LEG-2026-3190',
    serviceRequested: 'Complaint Drafting Assistance',
    dateSubmitted: '2026-09-10',
    status: 'In Progress',
    preferredLanguage: 'English',
    communicationMode: 'Chat',
    assignedSupportPerson: 'Legal Cell Desk',
    nextStep: 'Draft review by DLSA panel lawyer.',
    details: 'Drafting formal representation for police submission.',
  },
];

const INITIAL_DOCS: DocumentCheckitem[] = [
  {
    id: 'doc-1',
    name: 'Identity Proof',
    description: 'Aadhaar, Voter ID, Passport, or any government ID card.',
    category: 'Identification',
    status: 'Ready',
  },
  {
    id: 'doc-2',
    name: 'Incident Details & Timeline',
    description: 'Written account of dates, times, locations and events.',
    category: 'Statement',
    status: 'Ready',
  },
  {
    id: 'doc-3',
    name: 'Previous Complaint / Report',
    description: 'Copies of any prior complaints, police receipts or petitions.',
    category: 'Prior Actions',
    status: 'Pending',
  },
  {
    id: 'doc-4',
    name: 'Medical / Support Documents',
    description: 'Medical reports, discharge summaries or clinical notes if applicable.',
    category: 'Evidence',
    status: 'Pending',
  },
  {
    id: 'doc-5',
    name: 'Evidence / Supporting Files',
    description: 'Text messages, emails, photos, or audio recordings.',
    category: 'Evidence',
    status: 'Pending',
  },
  {
    id: 'doc-6',
    name: 'Contact Information of Witnesses',
    description: 'Names and phone numbers of individuals who witnessed the incident.',
    category: 'Witnesses',
    status: 'Pending',
  },
];

class LegalAidStore {
  private requests: LegalRequest[] = [];
  private docs: DocumentCheckitem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedReq = localStorage.getItem(STORAGE_KEY);
      if (savedReq) {
        this.requests = JSON.parse(savedReq);
      } else {
        this.requests = INITIAL_REQUESTS;
        this.saveToStorage();
      }

      const savedDocs = localStorage.getItem(DOC_STORAGE_KEY);
      if (savedDocs) {
        this.docs = JSON.parse(savedDocs);
      } else {
        this.docs = INITIAL_DOCS;
        this.saveDocsToStorage();
      }
    } catch {
      this.requests = INITIAL_REQUESTS;
      this.docs = INITIAL_DOCS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.requests));
    } catch (e) {
      console.error('Failed to save legal requests', e);
    }
  }

  private saveDocsToStorage() {
    try {
      localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(this.docs));
    } catch (e) {
      console.error('Failed to save legal docs', e);
    }
  }

  public getRequests(): LegalRequest[] {
    return [...this.requests];
  }

  public getDocs(): DocumentCheckitem[] {
    return [...this.docs];
  }

  public toggleDocStatus(docId: string): DocumentCheckitem[] {
    const doc = this.docs.find((d) => d.id === docId);
    if (doc) {
      doc.status = doc.status === 'Ready' ? 'Pending' : 'Ready';
      this.saveDocsToStorage();
    }
    return [...this.docs];
  }

  public createRequest(data: Omit<LegalRequest, 'id' | 'dateSubmitted' | 'status' | 'nextStep'>): LegalRequest {
    const newReq: LegalRequest = {
      ...data,
      id: `LEG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      dateSubmitted: new Date().toISOString().split('T')[0],
      status: 'Submitted',
      nextStep: 'Request received. Review by Legal Cell in progress (approx. 24 hours).',
    };
    this.requests.unshift(newReq);
    this.saveToStorage();
    return newReq;
  }
}

export const legalAidStore = new LegalAidStore();
