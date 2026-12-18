import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search, Lock, Terminal } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { AuditLog } from '../../types/case';
import { useLanguage } from '../../context/LanguageContext';

export const AdminAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => setLogs(caseStore.getAuditLogs());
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('securityAuditTrailTitle')}</h1>
            <p className="text-xs text-slate-500">{t('immutableLogSub')}</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950">
                    <th className="py-3 px-4">{t('timestampCol')}</th>
                    <th className="py-3 px-4">{t('actorCol')}</th>
                    <th className="py-3 px-4">{t('roleCol')}</th>
                    <th className="py-3 px-4">{t('actionCol')}</th>
                    <th className="py-3 px-4">{t('detailsCol')}</th>
                    <th className="py-3 px-4 text-right">{t('ipAddressCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold font-mono">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                      <td className="py-3 px-4 text-slate-400">{new Date(l.timestamp).toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white font-sans">{l.actorName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-gov-red-light text-gov-red text-[10px] font-bold font-sans">
                          {l.actorRole}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gov-red font-bold">{l.action}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-sans">{l.details}</td>
                      <td className="py-3 px-4 text-right text-slate-400">{l.ipAddress}</td>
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
