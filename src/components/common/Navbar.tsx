import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  PhoneCall, 
  Shield, 
  LogOut, 
  User as UserIcon, 
  LogIn, 
  Home, 
  Search, 
  FileEdit, 
  Activity, 
  Mic, 
  Bookmark, 
  HeartHandshake 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { NotificationPanel } from './NotificationPanel';
import { BackButton } from './BackButton';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, getDashboardRoute } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    if (user?.role === 'OFFICER') {
      navigate('/officer/cases');
    } else if (user?.role === 'COUNSELLOR') {
      navigate('/counsellor/cases');
    } else if (user?.role === 'ADMIN') {
      navigate('/admin/users');
    } else {
      navigate('/public/cases');
    }
  };

  const isHomePage = location.pathname === '/' || location.pathname === '/home';

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-md transition-colors w-full max-w-full">
      {/* ========================================================= */}
      {/* DESKTOP HEADER (Visible ONLY on screens >= 769px)         */}
      {/* ========================================================= */}
      <div className="hidden md:block w-full">
        {/* Top Government Banner */}
        <div className="bg-gov-red text-white py-1.5 px-4 text-sm font-bold">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>{t('govAuthority')}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/emergency" className="flex items-center gap-1.5 hover:underline font-extrabold text-amber-200">
                <PhoneCall className="w-4 h-4 animate-bounce" />
                <span>{t('emergencyHelpline')}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Desktop Header */}
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!isHomePage && <BackButton label={t('back')} />}
            <Link to={isAuthenticated ? getDashboardRoute() : '/'} className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-xl bg-gov-red flex items-center justify-center text-white font-black text-2xl shadow-md group-hover:scale-105 transition-transform">
                NH
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 dark:text-white text-xl sm:text-2xl tracking-tight">{t('portalTitle')}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-bold">
                  {t('portalSubtitle')}
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-gov-red flex items-center gap-1.5 text-base font-extrabold text-slate-700 dark:text-slate-200 transition-colors">
              <Home className="w-4.5 h-4.5 text-gov-red" />
              <span>Home</span>
            </Link>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases, support..."
                className="w-48 lg:w-64 pl-9 pr-4 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red transition-all"
              />
              <button type="submit" className="absolute left-2.5 top-2 text-slate-400 hover:text-gov-red">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector />
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <NotificationPanel />
                <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                <div className="flex items-center gap-2">
                  <Link to={getDashboardRoute()} className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <UserIcon className="w-4 h-4 text-gov-red" />
                    <div className="text-left">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-none">{user?.name}</p>
                      <span className="text-xs font-black text-gov-red uppercase">{user?.role}</span>
                    </div>
                  </Link>
                  <button onClick={handleLogout} type="button" className="p-2 text-slate-500 hover:text-gov-red dark:text-slate-400 dark:hover:text-red-400 transition-colors" title={t('signOut')}>
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login" className="flex items-center gap-2 px-5 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-sm font-extrabold rounded-xl shadow-md transition-all">
                <LogIn className="w-4 h-4" />
                <span>{t('portalAccessLogin')}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MOBILE HEADER (Visible ONLY on screens <= 768px)          */}
      {/* 4-Row E-Commerce Inspired Structure (No side drawer)      */}
      {/* ========================================================= */}
      <div className="block md:hidden w-full bg-white dark:bg-slate-900">
        {/* ROW 1: Toolbar Header (Logo + Brand Title | Icons) */}
        <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 min-w-0">
          {/* Left: Brand Logo & Title (Clean, NO overlap) */}
          <div className="flex items-center gap-2 min-w-0">
            {!isHomePage && <BackButton label={t('back')} />}
            <Link to={isAuthenticated ? getDashboardRoute() : '/'} className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gov-red flex items-center justify-center text-white font-black text-sm shadow-md shrink-0">
                NH
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-black text-slate-900 dark:text-white text-sm tracking-tight whitespace-nowrap">NHAA 14566</span>
                  <span className="text-[8px] font-black uppercase px-1 py-0.5 rounded bg-gov-red-light text-gov-red dark:bg-red-950 dark:text-red-300 shrink-0 leading-none">
                    Official
                  </span>
                </div>
                <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 truncate">
                  National Helpline Portal
                </span>
              </div>
            </Link>
          </div>

          {/* Right Toolbar Icons */}
          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle className="p-1.5" />

            {isAuthenticated && <NotificationPanel />}

            {isAuthenticated ? (
              <>
                <Link 
                  to={getDashboardRoute()} 
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-gov-red hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Dashboard"
                >
                  <UserIcon className="w-4.5 h-4.5" />
                </Link>
                <button
                  onClick={handleLogout}
                  type="button"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-gov-red dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                  title={t('signOut')}
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </>
            ) : (
              <Link 
                to="/login" 
                className="px-2.5 py-1.5 bg-gov-red text-white text-xs font-extrabold rounded-lg flex items-center gap-1 shadow-sm shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>

        {/* ROW 2: Full-Width Mobile Search Bar */}
        <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases, support, helpline..."
              className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red transition-all"
            />
            <button type="submit" className="absolute left-2.5 top-2.5 text-slate-400 hover:text-gov-red">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* ROW 3: Quick Action Horizontal Scrollable Pills */}
        <div className="overflow-x-auto whitespace-nowrap scrollbar-none px-3 py-2 bg-slate-50/80 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-bold">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-gov-red shrink-0" />
            <span>Home</span>
          </Link>

          <Link
            to="/public/self-assessment"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <Activity className="w-3.5 h-3.5 text-gov-red shrink-0" />
            <span>Self Assessment</span>
          </Link>

          <Link
            to="/public/assessment"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <FileEdit className="w-3.5 h-3.5 text-gov-red shrink-0" />
            <span>Start Assessment</span>
          </Link>

          <Link
            to="/public/assessment/voice"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Voice Assessment</span>
          </Link>

          <Link
            to="/public/cases"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            <span>Track Case</span>
          </Link>

          <Link
            to="/public/support"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm hover:border-gov-red transition-colors"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Get Support</span>
          </Link>

          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 dark:bg-red-950/80 text-gov-red dark:text-red-300 border border-red-200 dark:border-red-900 font-extrabold shrink-0 shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5 animate-pulse shrink-0" />
            <span>Emergency SOS</span>
          </Link>

          {/* Compact Language Selector Pill */}
          <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shrink-0 shadow-sm">
            <LanguageSelector />
          </div>
        </div>

        {/* ROW 4: Emergency SOS Hotline Banner */}
        <div className="bg-gov-red text-white py-1 px-3 text-center text-[11px] font-extrabold tracking-wide">
          <Link to="/emergency" className="inline-flex items-center justify-center gap-1.5 hover:underline text-amber-200">
            <PhoneCall className="w-3 h-3 animate-bounce shrink-0" />
            <span>Emergency SOS Hotline: 14566 • Toll-Free 24×7</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
