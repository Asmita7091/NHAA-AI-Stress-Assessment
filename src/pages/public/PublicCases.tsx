import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, ArrowRight, CheckCircle2, Filter, Search, Loader2 } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { BackButton } from '../../components/common/BackButton';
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

export const PublicCases: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useLanguage();

  useEffect(() => {
    const fetchCases = async () => {
      try {
        setLoading(true);
        const apiCases = await api.cases.getMyCases();
        if (apiCases && apiCases.length > 0) {
          setCases(apiCases.map(mapBackendCase));
        } else {
          setCases(caseStore.getCases());
        }
      } catch (err) {
        console.error('Failed to load API cases, using local store:', err);
        setCases(caseStore.getCases());
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  const filteredCases = cases.filter((c) => {
    const matchesSearch = c.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.language.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalFiled = cases.length;
  const activeCount = cases.filter(c => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
  const resolvedCount = cases.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BackButton labelKey="backToDashboard" to="/public/dashboard" />
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('myCasesHeader')}</h1>
                <p className="text-xs text-slate-500">{t('myCasesSubtitle')}</p>
              </div>
            </div>

            <Link
              to="/public/assessment"
              className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-colors"
            >
              + {t('startAssessment')}
            </Link>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">{t('totalCases')}</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">{totalFiled}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">{t('activeCases')}</p>
                <p className="text-2xl font-extrabold text-gov-red mt-0.5">{activeCount}</p>
              </div>
              <Clock className="w-8 h-8 text-gov-red" />
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">{t('resolvedCases')}</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-0.5">{resolvedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-500">{t('statusFilter')}</span>
              {['ALL', 'ASSESSMENT_COMPLETED', 'COUNSELLOR_ASSIGNED', 'SUPPORT_IN_PROGRESS', 'RESOLVED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    statusFilter === st
                      ? 'bg-gov-red text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Case Cards List */}
          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              <div className="p-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-gov-red" />
                <span className="text-xs font-bold text-slate-500">Loading cases from database...</span>
              </div>
            ) : filteredCases.length === 0 ? (
              <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 font-bold">
                {t('noCasesFound')}
              </div>
            ) : (
              filteredCases.map((c) => (
                <div key={c.id} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('caseId')}</span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-mono">{c.id}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <RiskBadge risk={c.riskCategory} sviScore={c.sviScore} size="sm" />
                      <Link
                        to={`/public/cases/${c.id}`}
                        className="px-3.5 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <span>{t('viewDetails')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('submittedDate')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {new Date(c.createdAt).toLocaleDateString()} ({c.language})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('currentStatus')}</span>
                      <span className="font-bold text-gov-red">
                        {c.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('assignedOfficer')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {c.assignedOfficerName || 'Triage Pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('assignedCounsellor')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {c.assignedCounsellorName || 'Pending'}
                      </span>
                    </div>
                  </div>

                  {c.narrativeText && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 italic truncate">
                      "{c.narrativeText}"
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
