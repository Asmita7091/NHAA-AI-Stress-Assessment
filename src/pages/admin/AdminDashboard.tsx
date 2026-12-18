import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Server, 
  Database, 
  Cpu, 
  Wifi, 
  FileText
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { StatCard } from '../../components/common/StatCard';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { CaseFile, SystemHealth } from '../../types/case';
import { INITIAL_SYSTEM_HEALTH } from '../../services/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const [users, setUsers] = useState(caseStore.getUsers());
  const [health] = useState<SystemHealth>(INITIAL_SYSTEM_HEALTH);
  const { t } = useLanguage();

  useEffect(() => {
    const loadAdminStats = async () => {
      try {
        const stats = await api.admin.getDashboard();
        if (stats) {
          // Sync with API stats if available
        }
      } catch (err) {
        console.warn('Backend admin dashboard endpoint load fallback to store:', err);
      }
      setCases(caseStore.getCases());
      setUsers(caseStore.getUsers());
    };
    loadAdminStats();
  }, []);

  const totalCases = cases.length;
  const criticalCases = cases.filter(c => c.riskCategory === 'CRITICAL').length;
  const counsellorsCount = users.filter(u => u.role === 'COUNSELLOR').length;
  const officersCount = users.filter(u => u.role === 'OFFICER').length;
  const pendingReferrals = cases.reduce((acc, c) => acc + (c.referrals ? c.referrals.filter(r => r.status === 'PENDING').length : 0), 0);
  const completedCases = cases.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  const timelineData = [
    { day: 'Mon', cases: 4, critical: 1 },
    { day: 'Tue', cases: 7, critical: 2 },
    { day: 'Wed', cases: 5, critical: 1 },
    { day: 'Thu', cases: 9, critical: 3 },
    { day: 'Fri', cases: 12, critical: 4 },
    { day: 'Sat', cases: 8, critical: 2 },
    { day: 'Sun', cases: 10, critical: 3 },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-8">
          <div>
            <span className="text-xs font-bold text-gov-red uppercase tracking-wider">{t('commandCenter')}</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('adminTitle')}
            </h1>
            <p className="text-xs text-slate-500">{t('adminSubheading')}</p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <StatCard title={t('totalActiveCases')} value={totalCases} icon={FileText} color="blue" />
            <StatCard title={t('criticalCases')} value={criticalCases} icon={AlertTriangle} color="red" />
            <StatCard title={t('officers')} value={officersCount} icon={Users} color="slate" />
            <StatCard title={t('counsellors')} value={counsellorsCount} icon={Users} color="emerald" />
            <StatCard title={t('pendingReferrals')} value={pendingReferrals} icon={Activity} color="amber" />
            <StatCard title={t('completedCases')} value={completedCases} icon={CheckCircle2} color="emerald" />
          </div>

          {/* System Health Section */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Server className="w-4 h-4 text-gov-red" /> {t('aiEngineHealth')}
              </h3>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                {t('allSystemsOperational')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3">
                <Cpu className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">{t('aiServiceLabel')}</p>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{health.aiService}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3">
                <Activity className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">{t('speechEngineLabel')}</p>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{health.speechService}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3">
                <FileText className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">{t('nlpServiceLabel')}</p>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{health.nlpService}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3">
                <Database className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">FastAPI & SQLite DB</p>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">ONLINE (Port 8000)</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3">
                <Wifi className="w-6 h-6 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-bold text-slate-500">{t('apiGatewayLabel')}</p>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{health.apiGateway}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{t('casesFiledOverTimeChartTitle')}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="cases" stroke="#DC2626" fill="#FEF2F2" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{t('criticalCaseFrequencyChartTitle')}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="critical" fill="#EF4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
