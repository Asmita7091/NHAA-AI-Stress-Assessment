import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  FileText, 
  Clock, 
  Share2, 
  AlertTriangle, 
  Eye,
  Loader2
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { StatCard } from '../../components/common/StatCard';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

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

export const OfficerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [cases, setCases] = useState<CaseFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOfficerData = async () => {
      try {
        setLoading(true);
        const apiCases = await api.officer.getCases();
        if (apiCases && apiCases.length > 0) {
          setCases(apiCases.map(mapBackendCase));
        } else {
          setCases(caseStore.getCases());
        }
      } catch (err) {
        console.error('Failed to load officer cases from API, falling back to local store:', err);
        setCases(caseStore.getCases());
      } finally {
        setLoading(false);
      }
    };
    loadOfficerData();
  }, []);

  const totalActive = cases.length;
  const criticalCount = cases.filter(c => c.riskCategory === 'CRITICAL').length;
  const highCount = cases.filter(c => c.riskCategory === 'HIGH').length;
  const moderateCount = cases.filter(c => c.riskCategory === 'MODERATE').length;
  const pendingReferralsCount = cases.reduce((acc, c) => acc + (c.referrals ? c.referrals.filter(r => r.status === 'PENDING').length : 0), 0);

  const pieData = [
    { name: t('criticalRisk'), value: criticalCount, color: '#EF4444' },
    { name: t('highRisk'), value: highCount, color: '#F97316' },
    { name: t('moderateRisk'), value: moderateCount, color: '#EAB308' },
    { name: t('lowRisk'), value: cases.filter(c => c.riskCategory === 'LOW').length, color: '#22C55E' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-gov-red uppercase tracking-wider">{t('nhaaTriageDesk')}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {t('goodMorning')}, {user?.name || 'Officer'}
              </h1>
              <p className="text-xs text-slate-500">{t('officerSubheading')}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/officer/referrals"
                className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>{t('referralQueue')} ({pendingReferralsCount})</span>
              </Link>
            </div>
          </div>

          {/* Metric Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title={t('totalActiveCases')}
              value={totalActive}
              icon={FileText}
              color="blue"
              subtitle={t('loggedInSystem')}
            />
            <StatCard
              title={t('criticalCases')}
              value={criticalCount}
              icon={ShieldAlert}
              color="red"
              subtitle="SVI Score 80-100"
            />
            <StatCard
              title={t('highRiskCases')}
              value={highCount}
              icon={AlertTriangle}
              color="orange"
              subtitle="SVI Score 65-79"
            />
            <StatCard
              title={t('moderateRisk')}
              value={moderateCount}
              icon={Clock}
              color="amber"
              subtitle="SVI Score 45-64"
            />
            <StatCard
              title={t('pendingReferrals')}
              value={pendingReferralsCount}
              icon={Share2}
              color="slate"
              subtitle={t('awaitingAction')}
            />
          </div>

          {/* Risk Distribution Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('riskLevelBreakdown')}
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4}>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Critical Priority Queue Table */}
            <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-gov-red" /> {t('triagePriorityQueue')}
                </h3>
                <Link to="/officer/cases" className="text-xs font-bold text-gov-red hover:underline">
                  {t('viewAll')} ({cases.length}) →
                </Link>
              </div>

              {loading ? (
                <div className="p-8 text-center flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-gov-red" />
                  <span className="text-xs text-slate-500">Loading cases from database...</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                        <th className="py-2 px-3">{t('caseId')}</th>
                        <th className="py-2 px-3">{t('riskCategory')}</th>
                        <th className="py-2 px-3">{t('svi')}</th>
                        <th className="py-2 px-3">{t('status')}</th>
                        <th className="py-2 px-3 text-right">{t('action')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                      {cases.slice(0, 5).map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-white">{c.id}</td>
                          <td className="py-3 px-3">
                            <RiskBadge risk={c.riskCategory} size="sm" />
                          </td>
                          <td className="py-3 px-3 font-bold font-mono text-gov-red">{c.sviScore}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
                              {c.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Link
                              to={`/officer/cases/${c.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1 bg-gov-red hover:bg-gov-red-hover text-white text-[11px] font-bold rounded-lg transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> {t('viewCase')}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
