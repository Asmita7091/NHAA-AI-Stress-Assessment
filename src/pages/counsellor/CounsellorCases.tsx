import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Brain, FileText, ArrowRight } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useLanguage } from '../../context/LanguageContext';

export const CounsellorCases: React.FC = () => {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => setCases(caseStore.getCases());
    update();
    return caseStore.subscribe(update);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('assignedVictimCareFiles')}</h1>
            <p className="text-xs text-slate-500">{t('traumaCounsellingCasesSub')}</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {cases.map((c) => (
              <div key={c.id} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">Case #{c.id}</span>
                    <RiskBadge risk={c.riskCategory} sviScore={c.sviScore} size="sm" />
                  </div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">{c.victimName} ({c.language})</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 max-w-md truncate">"{c.narrativeText}"</p>
                </div>
                <Link
                  to={`/counsellor/cases/${c.id}`}
                  className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5"
                >
                  <span>{t('openSessionRecords')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
