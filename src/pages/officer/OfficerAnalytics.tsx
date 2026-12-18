import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { useLanguage } from '../../context/LanguageContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const OfficerAnalytics: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => setCases(caseStore.getCases());
    update();
    return caseStore.subscribe(update);
  }, []);

  const riskData = [
    { name: `${t('criticalRisk')} (80-100)`, count: cases.filter(c => c.riskCategory === 'CRITICAL').length },
    { name: `${t('highRisk')} (65-79)`, count: cases.filter(c => c.riskCategory === 'HIGH').length },
    { name: `${t('moderateRisk')} (45-64)`, count: cases.filter(c => c.riskCategory === 'MODERATE').length },
    { name: `${t('lowRisk')} (0-44)`, count: cases.filter(c => c.riskCategory === 'LOW').length },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('officerAnalyticsTitle')}</h1>
            <p className="text-xs text-slate-500">{t('officerAnalyticsSub')}</p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{t('caseCountByRisk')}</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#DC2626" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
