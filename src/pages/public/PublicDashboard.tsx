import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileEdit, 
  MessageSquare, 
  Mic, 
  HeartHandshake, 
  Bookmark, 
  AlertTriangle, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  User,
  Activity
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { HelpCenterModal } from '../../components/common/HelpCenterModal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';

export const PublicDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useLanguage();
  const [cases, setCases] = useState<CaseFile[]>([]);

  useEffect(() => {
    const updateCases = () => {
      setCases(caseStore.getCases());
    };
    updateCases();
    return caseStore.subscribe(updateCases);
  }, []);

  const activeCase = cases.find(c => c.status !== 'RESOLVED' && c.status !== 'CLOSED') || cases[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-8 max-w-5xl space-y-8 min-w-0">
          {/* Welcome Header */}
          <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-white text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>{t('confidentialSpace')}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {t('welcomeBack')}, {user?.name || 'Friend'}
              </h1>
              <p className="text-sm text-red-100 font-medium max-w-xl">
                {t('safetyPrivacy')}
              </p>
            </div>
          </div>

          {/* Calm & Supportive Action Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('howCanWeHelp')}
              </h3>

              <button
                onClick={() => setIsHelpModalOpen(true)}
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold shadow-md shadow-gov-red/20 transition-all hover:scale-105 cursor-pointer"
                aria-label="Open Help Center"
              >
                <AlertTriangle className="w-4 h-4 animate-pulse text-amber-300" />
                {t('helpButton')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* 📝 Start Assessment */}
              <Link
                to="/public/assessment"
                className="p-5 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-red-50/80 dark:from-rose-950/50 dark:via-slate-900 dark:to-red-950/40 border border-rose-200/80 dark:border-rose-900/80 shadow-sm hover:shadow-md hover:border-gov-red transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-gov-red flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <FileEdit className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('startAssessment')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('startAssessmentDesc')}</p>
              </Link>

              {/* 📋 Patient Self-Assessment Card */}
              <Link
                to="/public/self-assessment"
                className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-yellow-50/80 dark:from-amber-950/50 dark:via-slate-900 dark:to-yellow-950/40 border border-amber-200/80 dark:border-amber-900/80 shadow-sm hover:shadow-md hover:border-amber-400 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('patientSelfAssessmentTitle')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('patientSelfAssessmentDesc')}</p>
              </Link>

              {/* 🎙 Voice Assessment */}
              <Link
                to="/public/assessment/voice"
                className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50/80 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40 border border-emerald-200/80 dark:border-emerald-900/80 shadow-sm hover:shadow-md hover:border-emerald-400 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Mic className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('voiceAssessment')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('voiceAssessmentDesc')}</p>
              </Link>

              {/* 🤝 Get Support */}
              <Link
                to="/public/support"
                className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-blue-50/80 dark:from-sky-950/50 dark:via-slate-900 dark:to-blue-950/40 border border-sky-200/80 dark:border-sky-900/80 shadow-sm hover:shadow-md hover:border-sky-400 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('getSupport')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('getSupportDesc')}</p>
              </Link>

              {/* 📌 Track My Case */}
              <Link
                to="/public/cases"
                className="p-5 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-indigo-50/80 dark:from-purple-950/50 dark:via-slate-900 dark:to-indigo-950/40 border border-purple-200/80 dark:border-purple-900/80 shadow-sm hover:shadow-md hover:border-purple-400 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Bookmark className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('trackCase')}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('trackCaseDesc')}</p>
              </Link>

              {/* 🚨 Emergency Help */}
              <Link
                to="/emergency"
                className="p-5 rounded-2xl bg-gradient-to-br from-red-100 via-rose-50 to-red-100 dark:from-red-950 dark:via-rose-950 dark:to-red-950 border border-red-300 dark:border-red-800 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-gov-red text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-base font-bold text-red-900 dark:text-red-200">{t('emergencySOS')}</h4>
                <p className="text-xs text-red-700 dark:text-red-300 mt-1">{t('emergencySOSDesc')}</p>
              </Link>
            </div>
          </div>

          {/* Active Case Section */}
          {activeCase && (
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('myActiveCase')}</span>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3 mt-0.5">
                    {t('caseLoggedId')}: <span className="font-mono text-gov-red">{activeCase.id}</span>
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <RiskBadge risk={activeCase.riskCategory} sviScore={activeCase.sviScore} size="md" />
                  <Link
                    to={`/public/cases/${activeCase.id}`}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
                  >
                    <span>{t('viewCaseDetails')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Progress Stepper Timeline */}
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
                  {t('currentResolutionStatus')}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
                  {[
                    { title: t('stepAssessmentCompleted'), done: true },
                    { title: t('stepCaseReviewed'), done: activeCase.status !== 'NEW' && activeCase.status !== 'ASSESSMENT_COMPLETED' },
                    { title: t('stepCounsellorAssigned'), done: activeCase.status === 'COUNSELLOR_ASSIGNED' || activeCase.status === 'SUPPORT_IN_PROGRESS' || activeCase.status === 'RESOLVED' },
                    { title: t('stepSupportInProgress'), done: activeCase.status === 'SUPPORT_IN_PROGRESS' || activeCase.status === 'RESOLVED' },
                  ].map((step, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border transition-all ${
                      step.done
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 font-bold'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400 font-medium'
                    }`}>
                      <div className="flex items-center justify-center gap-1.5 text-xs mb-1">
                        {step.done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Clock className="w-4 h-4 text-slate-400" />}
                        <span>{t('stepPrefix')}{idx + 1}</span>
                      </div>
                      <p className="text-xs">{step.title}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assigned Staff & Upcoming Session */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 text-gov-red flex items-center justify-center font-bold">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">{t('assignedCounsellor')}</span>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {activeCase.assignedCounsellorName || t('assignedSpecialistPending')}
                    </p>
                    <p className="text-[11px] text-slate-500">{t('traumaSupportDivision')}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">{t('nextScheduledSession')}</span>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Today at 16:00 IST (Tele-counselling)
                    </p>
                    <p className="text-[11px] text-emerald-600 font-semibold">{t('confirmedByCounsellor')}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <HelpCenterModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        onNavigateToChat={(customMsg) => {
          setIsHelpModalOpen(false);
          navigate('/public/assessment/chat', { state: { helpMessage: customMsg } });
        }}
      />

      <Footer />
    </div>
  );
};
