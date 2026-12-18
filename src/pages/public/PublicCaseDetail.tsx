import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useLanguage } from '../../context/LanguageContext';

const mapBackendCase = (c: any): CaseFile => ({
  id: c.case_number || `NHAA-${c.id}`,
  victimId: String(c.user_id),
  victimName: c.user_name || 'Complainant',
  narrativeText: c.description || c.input_text || 'Assessment recorded.',
  voiceAudioUrl: undefined,
  language: c.language ? c.language.toUpperCase() : 'EN',
  sviScore: c.svi_score ?? 0.5,
  riskCategory: (c.risk_level || 'MEDIUM').toUpperCase() as any,
  indicators: { fear: 'HIGH', threat: 'MODERATE', trauma: 'MODERATE', anxiety: 'HIGH', isolation: 'LOW', safetyConcern: 'HIGH' },
  status: (c.status || 'ASSESSMENT_COMPLETED').toUpperCase() as any,
  createdAt: c.created_at || new Date().toISOString(),
  updatedAt: c.updated_at || new Date().toISOString(),
  assignedOfficerName: c.assigned_officer_id ? `Officer #${c.assigned_officer_id}` : undefined,
  assignedCounsellorName: c.assigned_counsellor_id ? `Counsellor #${c.assigned_counsellor_id}` : undefined,
  sviDetails: {
    sviScore: c.svi_score ?? 0.5,
    riskCategory: (c.risk_level || 'MEDIUM').toUpperCase() as any,
    indicators: { fear: 'HIGH', threat: 'MODERATE', trauma: 'MODERATE', anxiety: 'HIGH', isolation: 'LOW', safetyConcern: 'HIGH' },
    confidenceScore: 92,
    recommendedServices: [],
    aiExplanation: 'Automated SVI evaluation completed.',
    timestamp: c.created_at || new Date().toISOString(),
  },
  timeline: (c.events || []).map((ev: any) => ({
    id: String(ev.id),
    title: ev.title,
    description: ev.description,
    timestamp: ev.created_at,
    actor: ev.created_by_name || 'System',
    role: ev.event_type || 'SYSTEM',
    status: (c.status || 'ASSESSMENT_COMPLETED').toUpperCase() as any,
  })),
  referrals: [],
  sessionNotes: [],
});

export const PublicCaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseFile, setCaseFile] = useState<CaseFile | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const backendData = await api.cases.getCaseById(id);
        if (backendData) {
          setCaseFile(mapBackendCase(backendData));
        } else {
          setCaseFile(caseStore.getCaseById(id));
        }
      } catch (err) {
        console.error('Failed to load case detail from backend:', err);
        setCaseFile(caseStore.getCaseById(id));
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row container mx-auto">
          <Sidebar />
          <main className="flex-1 min-w-0 p-8 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-gov-red" />
            <span className="text-xs font-bold text-slate-500">Loading case details...</span>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  if (!caseFile) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row container mx-auto">
          <Sidebar />
          <main className="flex-1 min-w-0 p-8 text-center">
            <h2 className="text-xl font-bold">{t('caseFileNotFound')}</h2>
            <Link to="/public/cases" className="text-xs text-gov-red font-bold hover:underline mt-2 block">
              {t('backToDashboard')}
            </Link>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-4xl space-y-6">
          <Link to="/public/cases" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-4 h-4" /> {t('backToDashboard')}
          </Link>

          {/* Header Card */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('victimCaseTracking')}</span>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">{caseFile.id}</h1>
              </div>
              <RiskBadge risk={caseFile.riskCategory} sviScore={caseFile.sviScore} size="md" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">{t('dateFiled')}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {new Date(caseFile.createdAt).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{t('assessmentLanguage')}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{caseFile.language}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{t('assignedOfficer')}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {caseFile.assignedOfficerName || 'Officer Triage Pending'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{t('assignedCounsellor')}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {caseFile.assignedCounsellorName || 'Counsellor Assignment Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Vertical Timeline Progress */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Case Status Timeline
            </h3>

            <div className="space-y-6 relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 ml-2">
              {[
                { title: 'Complaint & Assessment Submitted', text: 'Voice/Text AI assessment completed and recorded.', time: caseFile.createdAt },
                { title: 'Assessment Completed & SVI Calculated', text: `SVI vulnerability index calculated as ${caseFile.sviScore}/100.`, time: caseFile.createdAt },
                { title: 'Case Reviewed by Officer', text: caseFile.assignedOfficerName ? `Reviewed by ${caseFile.assignedOfficerName}` : 'In officer queue', time: caseFile.updatedAt },
                { title: 'Counsellor Assigned', text: caseFile.assignedCounsellorName ? `Assigned to ${caseFile.assignedCounsellorName}` : 'Awaiting counsellor match', time: caseFile.updatedAt },
                { title: 'Support In Progress', text: 'Tele-counselling & legal protection active.', time: 'Active' },
                { title: 'Case Resolved', text: 'Official resolution completed.', time: 'Pending completion' }
              ].map((evt, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-gov-red ring-4 ring-white dark:ring-slate-900 flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{evt.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{evt.text}</p>
                    <span className="text-[10px] text-slate-400 block mt-1">{evt.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
