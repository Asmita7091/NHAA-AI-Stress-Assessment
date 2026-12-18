import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home,
  LayoutDashboard, 
  FileText, 
  AlertTriangle, 
  Share2, 
  BarChart3, 
  Users, 
  ShieldCheck, 
  Settings, 
  Calendar, 
  LifeBuoy,
  HeartHandshake
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Sidebar: React.FC = () => {
  const { role, user } = useAuth();
  const { t } = useLanguage();

  const isCounsellor = (role && String(role).toLowerCase() === 'counsellor') || 
                       (user?.role && String(user.role).toLowerCase() === 'counsellor');

  const getRolePortalLabel = () => {
    switch (String(role || user?.role).toUpperCase()) {
      case 'OFFICER': return t('officerPortal');
      case 'COUNSELLOR': return t('counsellorPortal');
      case 'ADMIN': return t('adminPortal');
      default: return t('publicPortal');
    }
  };

  const getLinks = () => {
    const homeLink = { to: '/', label: 'Home Page', icon: Home };
    const normalizedRole = String(role || user?.role || '').toUpperCase();

    switch (normalizedRole) {
      case 'OFFICER':
        return [
          homeLink,
          { to: '/officer/dashboard', label: t('dashboard'), icon: LayoutDashboard },
          { to: '/officer/cases', label: t('allCases'), icon: FileText },
          { to: '/officer/referrals', label: t('referralsTriage'), icon: Share2 },
          { to: '/officer/analytics', label: t('riskAnalytics'), icon: BarChart3 },
        ];
      case 'COUNSELLOR':
        return [
          homeLink,
          { to: '/public/dashboard', label: t('myHub'), icon: LayoutDashboard },
          { to: '/public/assessment', label: t('startAssessment'), icon: AlertTriangle },
          { to: '/public/cases', label: t('myTrackedCases'), icon: FileText },
          { to: '/public/support', label: t('supportServices'), icon: LifeBuoy },
          { to: '/counsellor', label: 'Counsellor', icon: HeartHandshake },
        ];
      case 'ADMIN':
        return [
          homeLink,
          { to: '/admin/dashboard', label: t('dashboard'), icon: LayoutDashboard },
          { to: '/admin/users', label: t('userDirectory'), icon: Users },
          { to: '/admin/analytics', label: t('systemAnalytics'), icon: BarChart3 },
          { to: '/admin/audit-logs', label: t('securityAuditLogs'), icon: ShieldCheck },
          { to: '/admin/settings', label: t('portalSettings'), icon: Settings },
        ];
      default: {
        const publicLinks = [
          homeLink,
          { to: '/public/dashboard', label: t('myHub'), icon: LayoutDashboard },
          { to: '/public/assessment', label: t('startAssessment'), icon: AlertTriangle },
          { to: '/public/cases', label: t('myTrackedCases'), icon: FileText },
          { to: '/public/support', label: t('supportServices'), icon: LifeBuoy },
        ];
        if (isCounsellor) {
          publicLinks.push({ to: '/counsellor', label: 'Counsellor', icon: HeartHandshake });
        }
        return publicLinks;
      }
    }
  };

  const links = getLinks();

  return (
    <>
      {/* Mobile Horizontal Quick Navigation Bar (Visible on mobile screens < 768px) */}
      <div className="md:hidden w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-2 overflow-x-auto flex items-center gap-2 shrink-0 sticky top-0 z-30 shadow-sm">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all border shrink-0 min-h-[40px] ${
                  isActive
                    ? 'bg-gov-red text-white border-gov-red shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Desktop Sidebar Panel (Visible on screens >= 768px) */}
      <aside className="hidden md:flex w-64 lg:w-68 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col shrink-0 min-h-[calc(100vh-80px)]">
        {/* Role Badge Banner */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gov-red/10 text-gov-red font-extrabold flex items-center justify-center text-sm">
              {role?.[0]}
            </div>
            <div>
              <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">{getRolePortalLabel()}</p>
              <p className="text-xs text-slate-500 font-medium truncate max-w-[160px]">{user?.officialId || user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm sm:text-base font-bold transition-all ${
                    isActive
                      ? 'bg-gov-red text-white shadow-md shadow-gov-red/20 font-extrabold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 font-semibold">
          <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">NHAA 14566 v2026.1</p>
          <p>{t('nhaaVersion')}</p>
        </div>
      </aside>
    </>
  );
};
