import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const UnauthorizedPage: React.FC = () => {
  const { getDashboardRoute } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6 my-12">
        <div className="max-w-md w-full text-center p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 text-gov-red mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('accessDenied')}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('accessDeniedDesc')}
          </p>
          <Link
            to={getDashboardRoute()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('returnToAuthorized')}</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};
