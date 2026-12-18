import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { Referral } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useLanguage } from '../../context/LanguageContext';

export const OfficerReferrals: React.FC = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => {
      const allCases = caseStore.getCases();
      const allRefs = allCases.flatMap(c => c.referrals);
      setReferrals(allRefs);
    };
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('referralManagement')}</h1>
            <p className="text-xs text-slate-500">{t('referralSub')}</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {referrals.map((r) => (
              <div key={r.id} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{t('caseId')} #{r.caseId}</span>
                    <RiskBadge risk={r.priority} size="sm" />
                  </div>
                  <h4 className="text-sm font-bold text-gov-red mt-1">{r.type.replace(/_/g, ' ')} → {r.department}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{r.notes}</p>
                </div>
                <div className="text-right text-xs">
                  <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 font-bold block">
                    {r.status === 'IN_PROGRESS' ? t('inProgress') : t('pending')}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 block">{new Date(r.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
