import React from 'react';
import { Bell, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface CounsellorHeaderProps {
  counsellorName?: string;
  avatarUrl?: string;
  onlineStatus?: string;
  notificationCount?: number;
  onNotificationClick?: () => void;
}

export const CounsellorHeader: React.FC<CounsellorHeaderProps> = ({
  counsellorName = 'Dr. Meera Nair',
  avatarUrl,
  onlineStatus = 'Online & Available',
  notificationCount = 3,
  onNotificationClick
}) => {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-gov-red dark:text-red-300 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t('counsellorDivisionTitle')}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('counsellor.dashboard')}
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 italic">
          “Support. Understand. Respond.”
        </p>
      </div>

      <div className="flex items-center gap-4 self-end md:self-auto">
        <button
          onClick={onNotificationClick}
          type="button"
          className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gov-red text-white text-[10px] font-black flex items-center justify-center animate-pulse">
              {notificationCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-700 text-white font-extrabold text-base flex items-center justify-center shadow-md">
              {avatarUrl ? <img src={avatarUrl} alt={counsellorName} className="w-full h-full rounded-2xl object-cover" /> : 'MN'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
          </div>

          <div className="text-left">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              {counsellorName}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {onlineStatus}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
