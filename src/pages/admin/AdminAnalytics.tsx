import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Globe, MapPin, Clock, Brain } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { useLanguage } from '../../context/LanguageContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

export const AdminAnalytics: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => setCases(caseStore.getCases());
    update();
    return caseStore.subscribe(update);
  }, []);

  const languageData = [
    { name: 'Hindi', count: 42 },
    { name: 'English', count: 28 },
    { name: 'Bengali', count: 18 },
    { name: 'Tamil', count: 15 },
    { name: 'Telugu', count: 14 },
    { name: 'Marathi', count: 12 },
    { name: 'Gujarati', count: 9 },
  ];

  const stateData = [
    { state: 'Uttar Pradesh', cases: 38 },
    { state: 'Maharashtra', cases: 29 },
    { state: 'West Bengal', cases: 22 },
    { state: 'Tamil Nadu', cases: 19 },
    { state: 'Karnataka', cases: 16 },
    { state: 'Delhi NCR', cases: 14 },
  ];

  const supportTypeData = [
    { name: t('counselling'), value: 45, color: '#DC2626' },
    { name: t('legalAid'), value: 30, color: '#F97316' },
    { name: t('protectionShelter'), value: 15, color: '#EAB308' },
    { name: t('medicalSupport'), value: 10, color: '#22C55E' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('comprehensivePlatformAnalytics')}</h1>
            <p className="text-xs text-slate-500">{t('demographicBreakdownsDescription')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cases by Language */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Globe className="w-4 h-4 text-gov-red" /> {t('casesByLanguage')}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={languageData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#DC2626" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Support Type Distribution */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{t('supportTypeDistribution')}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={supportTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                      {supportTypeData.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cases by State */}
            <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gov-red" /> Cases by State Breakdown
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stateData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="state" type="category" width={110} />
                    <Tooltip />
                    <Bar dataKey="cases" fill="#1E293B" radius={[0, 6, 6, 0]} />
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
