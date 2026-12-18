import React from 'react';
import { Settings, Sliders, Shield, Save } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { useLanguage } from '../../context/LanguageContext';

export const AdminSettings: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-4xl space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('portalSettingsTitle')}</h1>
            <p className="text-xs text-slate-500">{t('configureSviScoringSub')}</p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs font-semibold">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-gov-red" /> {t('aiTriageSensitivitySettings')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">{t('criticalRiskCutoffLabel')}</label>
                  <input type="number" defaultValue={80} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">{t('highRiskCutoffLabel')}</label>
                  <input type="number" defaultValue={65} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
            </div>

            <button type="button" className="px-6 py-3 bg-gov-red text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2">
              <Save className="w-4 h-4" /> {t('saveConfiguration')}
            </button>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
