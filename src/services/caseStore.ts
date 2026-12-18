import { CaseFile, AuditLog, Referral, SessionNote, CaseStatus } from '../types/case';
import { User } from '../types/auth';
import { INITIAL_CASES, INITIAL_USERS, INITIAL_AUDIT_LOGS } from './mockData';

type Listener = () => void;

class CaseStore {
  private cases: CaseFile[];
  private users: User[];
  private auditLogs: AuditLog[];
  private listeners: Set<Listener> = new Set();

  constructor() {
    const savedCases = localStorage.getItem('nhaa_cases');
    const savedUsers = localStorage.getItem('nhaa_users');
    const savedLogs = localStorage.getItem('nhaa_logs');

    this.cases = savedCases ? JSON.parse(savedCases) : INITIAL_CASES;
    this.users = savedUsers ? JSON.parse(savedUsers) : INITIAL_USERS;
    this.auditLogs = savedLogs ? JSON.parse(savedLogs) : INITIAL_AUDIT_LOGS;
  }

  private notify() {
    localStorage.setItem('nhaa_cases', JSON.stringify(this.cases));
    localStorage.setItem('nhaa_users', JSON.stringify(this.users));
    localStorage.setItem('nhaa_logs', JSON.stringify(this.auditLogs));
    this.listeners.forEach(listener => listener());
  }

  public subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getCases(): CaseFile[] {
    return [...this.cases];
  }

  public getCaseById(id: string): CaseFile | undefined {
    return this.cases.find(c => c.id === id);
  }

  public getUsers(): User[] {
    return [...this.users];
  }

  public getAuditLogs(): AuditLog[] {
    return [...this.auditLogs];
  }

  public addCase(newCase: CaseFile, actorName = 'Victim', actorRole = 'PUBLIC'): CaseFile {
    this.cases = [newCase, ...this.cases];
    
    // Add audit log entry
    this.addAuditLog({
      actorId: newCase.victimId || 'anon',
      actorName,
      actorRole,
      action: 'SUBMIT_CASE',
      details: `Created Case #${newCase.id} with SVI score ${newCase.sviScore} (${newCase.riskCategory})`,
      ipAddress: '157.48.12.90'
    });

    this.notify();
    return newCase;
  }

  public updateCaseStatus(caseId: string, status: CaseStatus, actorName: string, actorRole: string, description?: string) {
    this.cases = this.cases.map(c => {
      if (c.id === caseId) {
        const updatedTimeline = [
          ...c.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Status Changed to ${status.replace(/_/g, ' ')}`,
            description: description || `Status updated by ${actorName}`,
            timestamp: new Date().toISOString(),
            actor: actorName,
            role: actorRole,
            status,
          }
        ];
        return {
          ...c,
          status,
          updatedAt: new Date().toISOString(),
          timeline: updatedTimeline,
        };
      }
      return c;
    });

    this.addAuditLog({
      actorId: actorName,
      actorName,
      actorRole,
      action: 'UPDATE_STATUS',
      details: `Updated status of Case #${caseId} to ${status}`,
      ipAddress: '10.240.12.89'
    });

    this.notify();
  }

  public assignCounsellor(caseId: string, counsellorId: string, counsellorName: string, officerName: string) {
    this.cases = this.cases.map(c => {
      if (c.id === caseId) {
        const updatedTimeline = [
          ...c.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Counsellor Assigned`,
            description: `Assigned to ${counsellorName} for crisis counselling support.`,
            timestamp: new Date().toISOString(),
            actor: officerName,
            role: 'OFFICER',
            status: 'COUNSELLOR_ASSIGNED' as CaseStatus,
          }
        ];
        return {
          ...c,
          assignedCounsellorId: counsellorId,
          assignedCounsellorName: counsellorName,
          status: 'COUNSELLOR_ASSIGNED' as CaseStatus,
          updatedAt: new Date().toISOString(),
          timeline: updatedTimeline,
        };
      }
      return c;
    });

    this.addAuditLog({
      actorId: officerName,
      actorName: officerName,
      actorRole: 'OFFICER',
      action: 'ASSIGN_COUNSELLOR',
      details: `Assigned Counsellor ${counsellorName} to Case #${caseId}`,
      ipAddress: '10.240.12.89'
    });

    this.notify();
  }

  public addReferral(referral: Omit<Referral, 'id' | 'createdAt' | 'updatedAt'>, actorName: string) {
    const newRef: Referral = {
      ...referral,
      id: `ref-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cases = this.cases.map(c => {
      if (c.id === referral.caseId) {
        return {
          ...c,
          referrals: [...c.referrals, newRef],
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });

    this.addAuditLog({
      actorId: actorName,
      actorName: actorName,
      actorRole: 'OFFICER',
      action: 'CREATE_REFERRAL',
      details: `Created ${referral.type} referral for Case #${referral.caseId}`,
      ipAddress: '10.240.12.89'
    });

    this.notify();
  }

  public addSessionNote(note: Omit<SessionNote, 'id'>, actorName: string) {
    const newNote: SessionNote = {
      ...note,
      id: `sn-${Date.now()}`,
    };

    this.cases = this.cases.map(c => {
      if (c.id === note.caseId) {
        return {
          ...c,
          sessionNotes: [newNote, ...c.sessionNotes],
          status: 'SUPPORT_IN_PROGRESS' as CaseStatus,
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });

    this.addAuditLog({
      actorId: actorName,
      actorName: actorName,
      actorRole: 'COUNSELLOR',
      action: 'ADD_SESSION_NOTE',
      details: `Added counselling session note for Case #${note.caseId}`,
      ipAddress: '10.240.14.33'
    });

    this.notify();
  }

  public updateUserStatus(userId: string, status: 'ACTIVE' | 'INACTIVE', adminName: string) {
    this.users = this.users.map(u => {
      if (u.id === userId) {
        return { ...u, status };
      }
      return u;
    });

    this.addAuditLog({
      actorId: adminName,
      actorName: adminName,
      actorRole: 'ADMIN',
      action: 'UPDATE_USER_STATUS',
      details: `Changed status of user ${userId} to ${status}`,
      ipAddress: '10.240.0.1'
    });

    this.notify();
  }

  private addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>) {
    const newLog: AuditLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.auditLogs = [newLog, ...this.auditLogs];
  }
}

export const caseStore = new CaseStore();
