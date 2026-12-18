import React from 'react';
import { HelpCircle, FileText } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useLanguage } from '../context/LanguageContext';

export const HelpPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-4 py-12 flex-1 max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950 text-gov-red mx-auto flex items-center justify-center font-bold">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {t('frequentlyAskedQuestions')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('portalSubtitle')}
          </p>
        </div>

        <div className="space-y-4">
          {[
            {
              q: t('sviCompositeScore'),
              a: t('aiAssessmentDesc'),
            },
            {
              q: t('voiceTitle'),
              a: t('privacyControlDesc'),
            },
            {
              q: t('stepAssessmentCompleted'),
              a: t('immediateTriageDesc'),
            },
            {
              q: t('trackCase'),
              a: t('trackCaseDesc'),
            },
          ].map((item, idx) => (
            <div key={idx} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-gov-red shrink-0" />
                {item.q}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pl-6 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};
