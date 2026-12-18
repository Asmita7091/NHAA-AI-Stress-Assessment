import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Scale, Stethoscope, Shield, PhoneCall, ArrowRight } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { CounsellingRequestModal } from '../../components/counselling/CounsellingRequestModal';
import { useLanguage } from '../../context/LanguageContext';

export const PublicSupport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isCounsellingModalOpen, setIsCounsellingModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-5xl space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {t('supportServicesHeader')}
            </h1>
            <p className="text-xs text-slate-500">
              {t('supportServicesSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 🧠 Talk to a Counsellor */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between hover:border-gov-red/30 transition-all">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950 text-gov-red flex items-center justify-center font-bold">
                  <Brain className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">🧠 {t('talkToCounsellor')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {t('teleCounsellingDesc')}
                </p>
              </div>
              <button
                onClick={() => setIsCounsellingModalOpen(true)}
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-gov-red hover:underline pt-2 w-max"
              >
                <span>{t('requestCounselling')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* ⚖ Legal Assistance */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
                  <Scale className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">⚖ {t('legalAid')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {t('legalAidDesc')}
                </p>
              </div>
              <Link
                to="/public/legal-aid"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:underline pt-2"
              >
                {t('requestService')} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 🏥 Medical Assistance */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">🏥 {t('psychologicalSupport')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {t('psychologicalSupportDesc')}
                </p>
              </div>
              <Link
                to="/public/psychological-support"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline pt-2"
              >
                {t('requestService')} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 🛡 Protection Support */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">🛡 {t('shelterHome')}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {t('shelterHomeDesc')}
                </p>
              </div>
              <Link
                to="/emergency"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline pt-2"
              >
                {t('requestService')} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Emergency Box */}
          <div className="p-6 bg-red-50 dark:bg-red-950/70 rounded-3xl border border-red-200 dark:border-red-900 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <PhoneCall className="w-8 h-8 text-gov-red shrink-0 animate-bounce" />
              <div>
                <h4 className="text-base font-bold text-red-900 dark:text-red-200">{t('emergencyHelpline')}</h4>
                <p className="text-xs text-red-700 dark:text-red-300">{t('emergencySOSDesc')}</p>
              </div>
            </div>
            <a
              href="tel:14566"
              className="px-6 py-3 bg-gov-red text-white text-xs font-extrabold rounded-xl shadow-md hover:bg-gov-red-hover transition-colors shrink-0"
            >
              {t('call14566')}
            </a>
          </div>
        </main>
      </div>

      {/* Counselling Request Modal */}
      <CounsellingRequestModal
        isOpen={isCounsellingModalOpen}
        onClose={() => setIsCounsellingModalOpen(false)}
        onOpenSession={(sessionId) => {
          setIsCounsellingModalOpen(false);
          navigate(`/public/counselling/session/${sessionId}`);
        }}
      />

      <Footer />
    </div>
  );
};
