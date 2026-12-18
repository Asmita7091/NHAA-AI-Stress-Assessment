import React, { useState } from 'react';
import { 
  AlertTriangle, 
  PhoneCall, 
  ShieldAlert, 
  Brain, 
  Scale, 
  Shield, 
  MessageSquare, 
  X, 
  ArrowLeft, 
  Search,
  RotateCcw,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ALL_HELPLINES, EMERGENCY_DIRECT_NUMBERS, HELPLINE_CATEGORIES } from '../../constants/helplines';

export interface HelpCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToChat?: (customMessage?: string) => void;
  onContinueAssessment?: () => void;
  hasSavedAssessment?: boolean;
  initialView?: 'MENU' | 'EMERGENCY' | 'DIRECTORY' | 'CATEGORY_INFO';
}

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  onClose,
  onNavigateToChat,
  onContinueAssessment,
  hasSavedAssessment = false,
  initialView = 'MENU'
}) => {
  const { t } = useLanguage();
  const [view, setView] = useState<'MENU' | 'EMERGENCY' | 'DIRECTORY' | 'CATEGORY_INFO'>(initialView);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryTopic, setCategoryTopic] = useState<{ title: string; desc: string; categoryFilter: string } | null>(null);

  if (!isOpen) return null;

  const filteredHelplines = ALL_HELPLINES.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.number.includes(searchQuery) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectOption = (optionKey: string) => {
    if (optionKey === 'EMERGENCY') {
      setView('EMERGENCY');
    } else if (optionKey === 'DIRECTORY') {
      setView('DIRECTORY');
      setSelectedCategory('All');
    } else if (optionKey === 'CHAT') {
      onClose();
      if (onNavigateToChat) {
        onNavigateToChat('I need help and assistance.');
      }
    } else if (optionKey === 'SAFETY') {
      setCategoryTopic({
        title: '🏠 Personal / Domestic Safety',
        desc: 'If you are facing domestic abuse, harassment, or feel unsafe at home or work, you can access legal protection, emergency shelter, or start a confidential triage assessment.',
        categoryFilter: 'Domestic Violence'
      });
      setView('CATEGORY_INFO');
    } else if (optionKey === 'MENTAL') {
      setCategoryTopic({
        title: '🧠 Mental Health & Emotional Support',
        desc: 'Access 24x7 confidential tele-counselling, trauma support, and psychological crisis rehabilitation with dedicated counsellors.',
        categoryFilter: 'Mental Health'
      });
      setView('CATEGORY_INFO');
    } else if (optionKey === 'LEGAL') {
      setCategoryTopic({
        title: '⚖️ Legal Help',
        desc: 'Free legal aid, protection order advice, and rights assistance through NALSA and legal services authorities across India.',
        categoryFilter: 'Legal Assistance'
      });
      setView('CATEGORY_INFO');
    } else if (optionKey === 'POLICE') {
      setCategoryTopic({
        title: '👮 Police / Official Assistance',
        desc: 'Reach immediate police control rooms, file official incident logs, or trigger confidential protection officer dispatch.',
        categoryFilter: 'Police'
      });
      setView('CATEGORY_INFO');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100 relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-modal-title"
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            {view !== 'MENU' && (
              <button
                onClick={() => setView('MENU')}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                aria-label="Back to Menu"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-gov-red text-xs font-bold">
              <AlertTriangle className="w-4 h-4" /> 🆘 NHAA Help Center
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label={t('closeHelpMenu')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          {/* VIEW: MENU */}
          {view === 'MENU' && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <h2 id="help-modal-title" className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {t('howCanWeHelpYou')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select an option below for immediate emergency support, helpline numbers, or guided assistance.
                </p>
              </div>

              {hasSavedAssessment && onContinueAssessment && (
                <button
                  onClick={() => {
                    onClose();
                    onContinueAssessment();
                  }}
                  type="button"
                  className="w-full p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 border-2 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-extrabold text-sm flex items-center justify-between shadow-md hover:scale-[1.01] transition-all"
                >
                  <span className="flex items-center gap-2.5">
                    <RotateCcw className="w-5 h-5 text-emerald-600 dark:text-emerald-400 animate-spin-slow" />
                    {t('continueAssessment')}
                  </span>
                  <span className="text-xs px-2.5 py-1 bg-emerald-600 text-white rounded-lg">Resume</span>
                </button>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 🚨 Immediate Danger */}
                <button
                  onClick={() => handleSelectOption('EMERGENCY')}
                  type="button"
                  className="sm:col-span-2 p-4 rounded-2xl bg-red-50 dark:bg-red-950/80 border-2 border-red-500 hover:bg-red-100 dark:hover:bg-red-900/90 text-left transition-all shadow-sm hover:shadow-md group flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gov-red text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <AlertTriangle className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-red-900 dark:text-red-200">
                        {t('immediateDangerOption')}
                      </h4>
                      <p className="text-xs text-red-700 dark:text-red-300">
                        Clickable 24x7 emergency call buttons (112, 100, 108, 101, 181)
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-5 h-5 text-gov-red shrink-0" />
                </button>

                {/* 🏠 Personal Safety */}
                <button
                  onClick={() => handleSelectOption('SAFETY')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('personalSafetyOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Domestic violence & safety guidance</p>
                  </div>
                </button>

                {/* 🧠 Mental Health */}
                <button
                  onClick={() => handleSelectOption('MENTAL')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('mentalHealthOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Tele-counselling & trauma care</p>
                  </div>
                </button>

                {/* ⚖️ Legal Help */}
                <button
                  onClick={() => handleSelectOption('LEGAL')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('legalHelpOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">NALSA legal aid representation</p>
                  </div>
                </button>

                {/* 👮 Police Assistance */}
                <button
                  onClick={() => handleSelectOption('POLICE')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('policeAssistanceOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Official protection & police logs</p>
                  </div>
                </button>

                {/* 📞 Helpline Directory */}
                <button
                  onClick={() => handleSelectOption('DIRECTORY')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950 text-gov-red flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('helplineNumbersOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Categorized 24x7 toll-free directory</p>
                  </div>
                </button>

                {/* 💬 Other / Something Else */}
                <button
                  onClick={() => handleSelectOption('CHAT')}
                  type="button"
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-gov-red text-left transition-all group flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('somethingElseOption')}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Type freely to AI Assistant</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* VIEW: EMERGENCY */}
          {view === 'EMERGENCY' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-900 space-y-3 text-center">
                <AlertTriangle className="w-10 h-10 text-gov-red mx-auto animate-bounce" />
                <h3 className="text-xl font-black text-red-900 dark:text-red-200 tracking-tight">
                  🚨 Emergency Support Section
                </h3>
                <p className="text-xs text-red-800 dark:text-red-300 leading-relaxed font-medium max-w-lg mx-auto">
                  {t('immediateDangerNotice')}
                </p>
                <p className="text-[11px] text-red-700 dark:text-red-400 font-semibold italic">
                  Note: Phone calls will only be initiated when you explicitly click a call button below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EMERGENCY_DIRECT_NUMBERS.map(item => (
                  <div 
                    key={item.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-3 hover:border-red-500 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                          {item.category}
                        </span>
                        <span className="font-mono font-black text-lg text-gov-red">{item.number}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {item.purpose}
                      </p>
                    </div>

                    <a
                      href={item.telUri}
                      className="w-full py-2.5 px-4 bg-gov-red hover:bg-gov-red-hover text-white font-extrabold text-xs rounded-xl shadow text-center flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                    >
                      <PhoneCall className="w-4 h-4" />
                      {t('callNow')} — {item.number}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: DIRECTORY */}
          {view === 'DIRECTORY' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {t('helplineDirectoryTitle')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('helplineDirectorySubtitle')}
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchHelplines')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {HELPLINE_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    type="button"
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-gov-red text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat === 'All' ? t('allCategories') : cat}
                  </button>
                ))}
              </div>

              {/* Helpline Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                {filteredHelplines.length > 0 ? (
                  filteredHelplines.map(item => (
                    <div 
                      key={item.id}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {item.category}
                          </span>
                          <span className="font-mono font-black text-sm text-gov-red">{item.number}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                          {item.purpose}
                        </p>
                      </div>

                      <a
                        href={item.telUri}
                        className="w-full py-2 px-3 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white font-bold text-xs rounded-xl shadow-sm text-center flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                        {t('callNow')} ({item.number})
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-8 text-center text-slate-400 text-xs">
                    No helplines found matching your search term.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: CATEGORY INFO */}
          {view === 'CATEGORY_INFO' && categoryTopic && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {categoryTopic.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {categoryTopic.desc}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    setView('DIRECTORY');
                    setSelectedCategory(categoryTopic.categoryFilter);
                  }}
                  type="button"
                  className="flex-1 py-3 px-4 bg-slate-900 hover:bg-black text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  View {categoryTopic.categoryFilter} Helplines
                </button>

                <button
                  onClick={() => handleSelectOption('CHAT')}
                  type="button"
                  className="flex-1 py-3 px-4 bg-gov-red hover:bg-gov-red-hover text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow"
                >
                  <MessageSquare className="w-4 h-4" />
                  Chat with AI Support
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between text-xs">
          <span className="text-slate-500 text-[11px]">
            NHAA 14566 National Helpline • Confidential & Free
          </span>
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-colors"
          >
            {t('closeHelpMenu')}
          </button>
        </div>
      </div>
    </div>
  );
};
