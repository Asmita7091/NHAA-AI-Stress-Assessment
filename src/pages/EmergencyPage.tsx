import React from 'react';
import { PhoneCall, AlertTriangle, Shield, HeartHandshake, MapPin } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useLanguage } from '../context/LanguageContext';

export const EmergencyPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-4 py-12 flex-1 max-w-4xl">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-gov-red text-xs font-bold animate-pulse">
            <AlertTriangle className="w-4 h-4" /> {t('emergencySOS')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {t('inPhysicalDangerTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            {t('inPhysicalDangerDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border-2 border-red-500 shadow-xl space-y-4 text-center">
            <PhoneCall className="w-10 h-10 text-gov-red mx-auto animate-bounce" />
            <h3 className="text-xl font-black text-slate-900 dark:text-white">{t('nhaaNationalHelpline')}</h3>
            <p className="text-3xl font-black text-gov-red font-mono">14566</p>
            <p className="text-xs text-slate-500">{t('footerTollFree')}</p>
            <a
              href="tel:14566"
              className="block w-full py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-colors"
            >
              {t('call14566')}
            </a>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg space-y-4 text-center">
            <Shield className="w-10 h-10 text-slate-900 dark:text-white mx-auto" />
            <h3 className="text-xl font-black text-slate-900 dark:text-white">{t('nationalEmergencyNumber')}</h3>
            <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">112</p>
            <p className="text-xs text-slate-500">{t('emergencySOSDesc')}</p>
            <a
              href="tel:112"
              className="block w-full py-3 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-extrabold rounded-xl shadow-md transition-colors"
            >
              {t('call112')}
            </a>
          </div>
        </div>

        {/* Specialized Helpline List */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            {t('supportServicesHeader')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{t('womenHelplineNCW')}</p>
                <p className="text-[11px] text-slate-500">{t('policeProtectionDesc')}</p>
              </div>
              <span className="font-mono text-sm font-extrabold text-gov-red">1091</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{t('nationalTeleMANAS')}</p>
                <p className="text-[11px] text-slate-500">{t('teleCounsellingDesc')}</p>
              </div>
              <span className="font-mono text-sm font-extrabold text-gov-red">14416</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{t('nationalCybercrimeHelpline')}</p>
                <p className="text-[11px] text-slate-500">{t('legalAidDesc')}</p>
              </div>
              <span className="font-mono text-sm font-extrabold text-gov-red">1930</span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{t('childlineIndia')}</p>
                <p className="text-[11px] text-slate-500">{t('shelterHomeDesc')}</p>
              </div>
              <span className="font-mono text-sm font-extrabold text-gov-red">1098</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
