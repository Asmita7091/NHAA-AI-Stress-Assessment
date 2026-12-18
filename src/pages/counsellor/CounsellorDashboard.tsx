import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { CounsellorHeader } from '../../components/counsellor/CounsellorHeader';
import { OverviewCards } from '../../components/counsellor/OverviewCards';
import { IncomingRequests } from '../../components/counsellor/IncomingRequests';
import { AIStressAlerts } from '../../components/counsellor/AIStressAlerts';
import { StressChart } from '../../components/counsellor/StressChart';
import { CaseManagementTable } from '../../components/counsellor/CaseManagementTable';
import { FollowUpManagement } from '../../components/counsellor/FollowUpManagement';
import { EscalationDialog } from '../../components/counsellor/EscalationDialog';
import { CaseDetailsModal } from '../../components/counsellor/CaseDetailsModal';
import { AlertTriangle, PhoneCall, ShieldAlert, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export const CounsellorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [isEscalationOpen, setIsEscalationOpen] = useState(false);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        await api.counsellor.getCases();
      } catch (e) {
        console.warn('API fetch fallback to local store:', e);
      }
    };
    fetchCases();
  }, []);

  const handleViewCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setIsCaseModalOpen(true);
  };

  const handleStartSession = (caseId: string) => {
    navigate(`/counsellor/cases/${caseId}`);
  };

  const handleScheduleFollowup = (caseId: string) => {
    setSelectedCaseId(caseId);
    setIsCaseModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-8">
          {/* Header */}
          <CounsellorHeader
            counsellorName={user?.name || 'Dr. Meera Nair'}
            notificationCount={3}
            onNotificationClick={() => navigate('/counsellor/cases')}
          />

          {/* Section 1: 4 Overview Cards */}
          <OverviewCards
            assignedCount={24}
            highPriorityCount={5}
            stressAlertsCount={8}
            resolvedCount={36}
          />

          {/* Section: Incoming Counselling Requests Queue */}
          <IncomingRequests
            onAcceptRequest={(reqId) => {
              setSelectedCaseId(reqId);
              setIsCaseModalOpen(true);
            }}
          />

          {/* Section 2: AI Stress Alerts */}
          <AIStressAlerts onViewCase={handleViewCase} />

          {/* Section 3: Stress Vulnerability Overview Chart */}
          <StressChart />

          {/* Section 4: My Assigned Cases Filterable Table */}
          <CaseManagementTable
            onViewCase={handleViewCase}
            onStartSession={handleStartSession}
            onScheduleFollowup={handleScheduleFollowup}
          />

          {/* Section 8: Upcoming Follow-ups Management */}
          <FollowUpManagement />

          {/* Section 9: Emergency Escalation Banner */}
          <div className="p-6 rounded-3xl bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-900 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-red-900 dark:text-red-200">
                  Emergency Support & Escalation Protocol
                </h4>
                <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                  If the assessment indicates an immediate safety concern, follow the appropriate emergency escalation protocol.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => setIsEscalationOpen(true)}
                type="button"
                className="px-4 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow flex items-center gap-1.5 transition-all hover:scale-105"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Escalate Case</span>
              </button>

              <button
                onClick={() => setIsEscalationOpen(true)}
                type="button"
                className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-extrabold rounded-xl shadow flex items-center gap-1.5 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <span>Contact Officer</span>
              </button>
            </div>
          </div>

          {/* Section 12 Footer Disclaimer */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
            <Info className="w-4 h-4 text-gov-red shrink-0" />
            <span>
              AI provides supportive insights. Final assessment and intervention decisions remain with qualified professionals.
            </span>
          </div>
        </main>
      </div>

      {/* Case Details Modal */}
      <CaseDetailsModal
        isOpen={isCaseModalOpen}
        onClose={() => setIsCaseModalOpen(false)}
        caseId={selectedCaseId || 'NHAA-2026-1024'}
        onEscalate={() => {
          setIsCaseModalOpen(false);
          setIsEscalationOpen(true);
        }}
      />

      {/* Escalation Confirmation Dialog */}
      <EscalationDialog
        isOpen={isEscalationOpen}
        onClose={() => setIsEscalationOpen(false)}
        caseId={selectedCaseId || 'NHAA-2026-1024'}
        onEscalateConfirm={(reason) => {
          console.log('Escalated case with reason:', reason);
        }}
        onContactOfficerConfirm={() => {
          alert('Connecting to Protection Officer on duty...');
        }}
      />

      <Footer />
    </div>
  );
};
