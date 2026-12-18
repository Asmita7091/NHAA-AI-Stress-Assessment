import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Eye } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useLanguage } from '../../context/LanguageContext';

export const OfficerCases: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => setCases(caseStore.getCases());
    update();
    return caseStore.subscribe(update);
  }, []);

  const filteredCases = cases.filter((c) => {
    const matchesSearch = c.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.victimName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.language.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = riskFilter === 'ALL' || c.riskCategory === riskFilter;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('officerCaseDirectory')}</h1>
              <p className="text-xs text-slate-500">{t('officerCaseDirSub')}</p>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[240px]">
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
              <span className="text-xs font-bold text-slate-500">{t('riskFilter')}:</span>
              {['ALL', 'CRITICAL', 'HIGH', 'MODERATE', 'LOW'].map((rf) => (
                <button
                  key={rf}
                  onClick={() => setRiskFilter(rf)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    riskFilter === rf
                      ? 'bg-gov-red text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {rf}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950">
                    <th className="py-3 px-4">{t('caseId')}</th>
                    <th className="py-3 px-4">{t('victimProfile')}</th>
                    <th className="py-3 px-4">{t('language')}</th>
                    <th className="py-3 px-4">{t('riskLevel')}</th>
                    <th className="py-3 px-4">{t('sviScore')}</th>
                    <th className="py-3 px-4">{t('assignedCounsellor')}</th>
                    <th className="py-3 px-4">{t('status')}</th>
                    <th className="py-3 px-4 text-right">{t('action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {filteredCases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">{c.id}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{c.victimName}</td>
                      <td className="py-3.5 px-4 text-slate-500">{c.language}</td>
                      <td className="py-3.5 px-4">
                        <RiskBadge risk={c.riskCategory} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-gov-red">{c.sviScore} / 100</td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {c.assignedCounsellorName || t('unassigned')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                          {c.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/officer/cases/${c.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> {t('reviewCase')}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
