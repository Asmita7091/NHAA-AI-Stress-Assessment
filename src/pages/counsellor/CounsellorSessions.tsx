import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle2, Video } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useLanguage } from '../../context/LanguageContext';

export const CounsellorSessions: React.FC = () => {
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('teleCounsellingScheduleTitle')}</h1>
            <p className="text-xs text-slate-500">{t('scheduledVictimSessionsSub')}</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gov-red" /> {t('todaysAppointmentRoster')}
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {cases.slice(0, 3).map((c, i) => (
                <div key={c.id} className="py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 text-gov-red flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Case #{c.id} ({c.victimName})</p>
                      <p className="text-[11px] text-slate-500">{t('language')}: {c.language}</p>
                    </div>
                  </div>
                  <RiskBadge risk={c.riskCategory} size="sm" />
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-900 dark:text-white block">
                      {i === 0 ? '16:00 IST (Active)' : '17:30 IST'}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-bold">{t('confirmedTelesession')}</span>
                  </div>
                  <button
                    type="button"
                    className="px-4 py-2 bg-gov-red text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm hover:bg-gov-red-hover"
                  >
                    <Video className="w-3.5 h-3.5" /> {t('launchSession')}
                  </button>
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
