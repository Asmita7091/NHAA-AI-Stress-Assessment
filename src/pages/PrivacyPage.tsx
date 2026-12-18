import React from 'react';
import { Lock, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useLanguage } from '../context/LanguageContext';

export const PrivacyPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-4 py-12 flex-1 max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950 text-gov-red mx-auto flex items-center justify-center font-bold">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {t('privacyPolicyDataProtections')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('portalSubtitle')}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs sm:text-sm leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gov-red" /> {t('privacyConsentTitle')}
            </h3>
            <p className="text-slate-600 dark:text-slate-300">
              {t('privacyConsentDesc')}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-gov-red" /> {t('footerNoticeTitle')}
            </h3>
            <p className="text-slate-600 dark:text-slate-300">
              {t('footerNoticeBody')}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gov-red" /> {t('privacyInformedConsent')}
            </h3>
            <p className="text-slate-600 dark:text-slate-300">
              {t('consentDesc')}
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
