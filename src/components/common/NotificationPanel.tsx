import React, { useState } from 'react';
import { Bell, ShieldAlert, CheckCircle, Clock, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const NotificationPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { role } = useAuth();
  const { t } = useLanguage();

  const getMockNotifications = () => {
    switch (role) {
      case 'PUBLIC':
        return [
          { id: '1', title: 'Counsellor Assigned', text: 'Dr. Meera Nair has been assigned to your active case.', time: '10 mins ago', type: 'info' },
          { id: '2', title: 'Assessment Processed', text: 'AI Stress & Vulnerability Index computed.', time: '1 hour ago', type: 'success' }
        ];
      case 'OFFICER':
        return [
          { id: '1', title: 'CRITICAL CASE ALERT', text: 'New Case #NHAA-2026-1023 scored SVI 91 (Critical Threat)', time: 'Just now', type: 'alert' },
          { id: '2', title: 'Pending Referral', text: 'Legal Aid referral awaiting officer endorsement.', time: '30 mins ago', type: 'info' }
        ];
      case 'COUNSELLOR':
        return [
          { id: '1', title: 'Session Reminder', text: 'Upcoming crisis session with Ananya S. at 16:00', time: '15 mins ago', type: 'info' },
          { id: '2', title: 'New Case Assignment', text: 'Case #NHAA-2026-1023 assigned for trauma support.', time: '1 hour ago', type: 'success' }
        ];
      case 'ADMIN':
        return [
          { id: '1', title: 'System Diagnostics', text: 'All 5 core backend modules operating at 100% health.', time: '5 mins ago', type: 'success' },
          { id: '2', title: 'Security Audit', text: 'Role-based route authorization log verified.', time: '2 hours ago', type: 'info' }
        ];
      default:
        return [];
    }
  };

  const notifications = getMockNotifications();

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        title={t('notifications')}
      >
        <Bell className="w-5 h-5" />
        {notifications.length > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gov-red rounded-full ring-2 ring-white dark:ring-slate-900" />
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-x-2 top-16 sm:absolute sm:inset-auto sm:right-0 sm:mt-2 sm:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-gov-red" /> {t('notifications')}
            </h4>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-xs text-slate-500 text-center">{t('noNewNotifications')}</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                  <div className="flex items-start gap-3">
                    {n.type === 'alert' ? (
                      <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    ) : n.type === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</h5>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.text}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
