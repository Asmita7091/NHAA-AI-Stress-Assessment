import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  HeartHandshake, 
  PhoneCall, 
  Lock, 
  ArrowRight,
  CheckCircle2,
  Brain,
  Sparkles,
  FileCheck
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, getDashboardRoute } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 bg-gradient-to-b from-red-50/60 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-full px-2 break-words">
              {t('heroTitle')}
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 font-normal w-full max-w-2xl mx-auto leading-relaxed px-2">
              {t('heroSubtitle')}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm sm:max-w-none mx-auto">
              <Link
                to={isAuthenticated ? getDashboardRoute() : '/public/assessment'}
                className="w-full sm:w-auto max-w-[360px] flex items-center justify-center gap-2.5 px-6 py-3.5 sm:px-8 sm:py-4 bg-gov-red hover:bg-gov-red-hover text-white text-sm sm:text-base font-extrabold rounded-xl shadow-lg shadow-gov-red/30 transition-all hover:scale-105 min-h-[48px]"
              >
                <span>{t('getHelp')}</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </Link>

              <Link
                to={isAuthenticated ? getDashboardRoute() : '/login'}
                className="w-full sm:w-auto max-w-[360px] flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-sm sm:text-base font-bold rounded-xl shadow-sm transition-colors min-h-[48px]"
              >
                <FileCheck className="w-5 h-5 text-gov-red shrink-0" />
                <span>{t('trackCase')}</span>
              </Link>

              <Link
                to="/login"
                className="w-full sm:w-auto max-w-[360px] flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm sm:text-base font-bold rounded-xl transition-colors min-h-[48px]"
              >
                <Shield className="w-5 h-5 text-slate-500 shrink-0" />
                <span>{t('officialLogin')}</span>
              </Link>
            </div>

            {/* Trust Banner */}
            <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 sm:gap-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {t('confidentialSecure')}
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {t('realtimeTriage')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calm, Supportive Section */}
      <section className="py-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('safeSupportiveTitle')}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-2">
              {t('safeSupportiveSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Start Assessment */}
            <div className="p-6 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500 transition-all space-y-4 shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center font-bold shadow-sm">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-rose-950 dark:text-rose-100">{t('startAssessment')}</h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                {t('aiAssessmentDesc')}
              </p>
            </div>

            {/* Card 2: Immediate Triage */}
            <div className="p-6 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500 transition-all space-y-4 shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold shadow-sm">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-amber-950 dark:text-amber-100">{t('immediateTriageTitle')}</h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                {t('immediateTriageDesc')}
              </p>
            </div>

            {/* Card 3: Privacy & Control */}
            <div className="p-6 rounded-2xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500 transition-all space-y-4 shadow-sm hover:shadow-md">
              <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center font-bold shadow-sm">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-sky-950 dark:text-sky-100">{t('privacyControlTitle')}</h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                {t('privacyControlDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-us" className="py-16 sm:py-20 bg-slate-100/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 max-w-6xl space-y-16">
          {/* Section Heading & Subheading */}
          <div className="text-center space-y-3">
            <span className="inline-block px-6 py-2 sm:px-8 sm:py-2.5 rounded-full bg-red-100 dark:bg-red-950/80 text-gov-red dark:text-red-300 text-sm sm:text-base font-black uppercase tracking-widest border border-red-200 dark:border-red-900 shadow-sm">
              ABOUT US
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              "Your Voice Matters. Your Rights Matter."
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              NHAA 14566 is an AI-assisted victim support platform designed to help victims and complainants understand their options and access appropriate support.
            </p>
          </div>

          {/* Our Mission */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h3 className="text-2xl sm:text-3xl font-black text-gov-red dark:text-red-400">
                Our Mission
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 font-medium leading-relaxed italic">
                "To make support easier to access, easier to understand, and safer for every victim and complainant."
              </p>
            </div>

            {/* 3 Mission Cards (1 row on desktop, stacked on mobile) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Listen */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md hover:border-gov-red transition-all group flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/80 text-gov-red flex items-center justify-center text-2xl font-bold group-hover:scale-110 transition-transform">
                  👂
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Listen</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Understand the user's concern.
                </p>
              </div>

              {/* Card 2: Assess */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md hover:border-gov-red transition-all group flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 flex items-center justify-center text-2xl font-bold group-hover:scale-110 transition-transform">
                  🤖
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Assess</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Identify support needs.
                </p>
              </div>

              {/* Card 3: Connect */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md hover:border-gov-red transition-all group flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 flex items-center justify-center text-2xl font-bold group-hover:scale-110 transition-transform">
                  🤝
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Connect</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Guide toward appropriate assistance.
                </p>
              </div>
            </div>
          </div>

          {/* Know Your Rights */}
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-sm sm:text-base font-black uppercase text-gov-red dark:text-red-400 tracking-widest">YOUR PROTECTION & FREEDOMS</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2">
                <span>🛡️</span> Know Your Rights
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Everyone deserves safety, dignity and access to appropriate support.
              </p>
            </div>

            {/* 5 Rights Cards: Row 1 (3 Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {/* Card 1: Right to Safety */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-red-50/80 dark:from-rose-950/50 dark:via-slate-900 dark:to-red-950/40 border border-rose-200/80 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500 transition-all group flex flex-col space-y-3 shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-gov-red text-white shadow-sm flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  🛡️
                </div>
                <h4 className="text-base sm:text-lg font-black text-rose-950 dark:text-rose-100">Right to Safety</h4>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  Seek protection and appropriate support when facing danger.
                </p>
              </div>

              {/* Card 2: Dignity & Respect */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-yellow-50/80 dark:from-amber-950/50 dark:via-slate-900 dark:to-yellow-950/40 border border-amber-200/80 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500 transition-all group flex flex-col space-y-3 shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white shadow-sm flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  🤝
                </div>
                <h4 className="text-base sm:text-lg font-black text-amber-950 dark:text-amber-100">Dignity & Respect</h4>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  Be treated with dignity and respect without blame.
                </p>
              </div>

              {/* Card 3: Right to Privacy */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-blue-50/80 dark:from-sky-950/50 dark:via-slate-900 dark:to-blue-950/40 border border-sky-200/80 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500 transition-all group flex flex-col space-y-3 shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white shadow-sm flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  🔒
                </div>
                <h4 className="text-base sm:text-lg font-black text-sky-950 dark:text-sky-100">Right to Privacy</h4>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  Personal information should be handled responsibly and confidentially.
                </p>
              </div>
            </div>

            {/* 5 Rights Cards: Row 2 (2 Cards Centered) */}
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              {/* Card 4: Access to Legal Aid */}
              <div className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)] p-6 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-indigo-50/80 dark:from-purple-950/50 dark:via-slate-900 dark:to-indigo-950/40 border border-purple-200/80 dark:border-purple-900/80 hover:border-purple-400 dark:hover:border-purple-500 transition-all group flex flex-col space-y-3 shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white shadow-sm flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  ⚖️
                </div>
                <h4 className="text-base sm:text-lg font-black text-purple-950 dark:text-purple-100">Access to Legal Aid</h4>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  Eligible persons can seek legal aid under applicable law.
                </p>
              </div>

              {/* Card 5: Information & Support */}
              <div className="w-full sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)] p-6 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50/80 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40 border border-emerald-200/80 dark:border-emerald-900/80 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all group flex flex-col space-y-3 shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white shadow-sm flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  ℹ️
                </div>
                <h4 className="text-base sm:text-lg font-black text-emerald-950 dark:text-emerald-100">Information & Support</h4>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  Access clear information about available support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Key Sections */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950 space-y-16">
        <div className="container mx-auto px-4">

          {/* Section 1: How It Works */}
          <div className="mb-16">
            <div className="text-center mb-10">
              <span className="text-sm sm:text-base font-black uppercase text-gov-red dark:text-red-400 tracking-widest">{t('stepByStepWorkflow')}</span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{t('howItWorksTitle')}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { 
                  step: '01', 
                  title: t('howItWorksStep1'), 
                  text: t('howItWorksStep1Desc'),
                  cardStyle: 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500',
                  badgeStyle: 'bg-gov-red text-white',
                  titleStyle: 'text-rose-950 dark:text-rose-100',
                },
                { 
                  step: '02', 
                  title: t('howItWorksStep2'), 
                  text: t('howItWorksStep2Desc'),
                  cardStyle: 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500',
                  badgeStyle: 'bg-sky-600 text-white',
                  titleStyle: 'text-sky-950 dark:text-sky-100',
                },
                { 
                  step: '03', 
                  title: t('howItWorksStep3'), 
                  text: t('howItWorksStep3Desc'),
                  cardStyle: 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500',
                  badgeStyle: 'bg-amber-600 text-white',
                  titleStyle: 'text-amber-950 dark:text-amber-100',
                },
                { 
                  step: '04', 
                  title: t('howItWorksStep4'), 
                  text: t('howItWorksStep4Desc'),
                  cardStyle: 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/80 hover:border-emerald-400 dark:hover:border-emerald-500',
                  badgeStyle: 'bg-emerald-600 text-white',
                  titleStyle: 'text-emerald-950 dark:text-emerald-100',
                },
              ].map((item) => (
                <div 
                  key={item.step} 
                  className={`p-6 rounded-2xl border transition-all duration-200 space-y-3 shadow-sm hover:shadow-md ${item.cardStyle}`}
                >
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black font-mono text-sm shadow-sm ${item.badgeStyle}`}>
                    {item.step}
                  </div>
                  <h4 className={`text-base sm:text-lg font-black ${item.titleStyle}`}>{item.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: AI-Assisted Assessment */}
          <div className="mb-16 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-sm sm:text-base font-black uppercase text-gov-red dark:text-red-400 tracking-widest">{t('multimodalAiScreening')}</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{t('aiAssessmentSectionTitle')}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  {t('aiAssessmentSectionDesc')}
                </p>
                <ul className="mt-4 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gov-red" /> {t('voiceAssessmentDesc')}</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gov-red" /> {t('chatAssessmentDesc')}</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gov-red" /> {t('startAssessmentDesc')}</li>
                </ul>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{t('assessmentResultTitle')}</span>
                  <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs font-bold">{t('highPriority')}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium"><span>{t('sviCompositeScore')}</span><span className="font-bold text-red-600">78 / 100</span></div>
                  <div className="flex justify-between text-xs font-medium"><span>{t('currentResolutionStatus')}</span><span className="font-bold text-amber-600">{t('stepAssessmentCompleted')}</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Available Support */}
          <div className="mb-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{t('supportServicesTitle')}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Psychological Support */}
              <div className="p-6 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500 transition-all space-y-3 text-center shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center font-bold mx-auto shadow-sm">
                  <Brain className="w-6 h-6" />
                </div>
                <h4 className="text-base sm:text-lg font-black text-rose-950 dark:text-rose-100">{t('psychologicalSupport')}</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{t('psychologicalSupportDesc')}</p>
              </div>

              {/* Card 2: Legal Assistance */}
              <div className="p-6 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500 transition-all space-y-3 text-center shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold mx-auto shadow-sm">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="text-base sm:text-lg font-black text-amber-950 dark:text-amber-100">{t('legalAssistanceTitle')}</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{t('legalAssistanceDesc')}</p>
              </div>

              {/* Card 3: Protection Shelters */}
              <div className="p-6 rounded-2xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500 transition-all space-y-3 text-center shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center font-bold mx-auto shadow-sm">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-base sm:text-lg font-black text-sky-950 dark:text-sky-100">{t('protectionShelterTitle')}</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{t('protectionShelterDesc')}</p>
              </div>

              {/* Card 4: 24x7 Helpline 14566 */}
              <div className="p-6 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/80 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all space-y-3 text-center shadow-sm hover:shadow-md">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold mx-auto shadow-sm">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <h4 className="text-base sm:text-lg font-black text-emerald-950 dark:text-emerald-100">{t('helpline14566')}</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{t('helpline14566Desc')}</p>
              </div>
            </div>
          </div>

          {/* Section 5: Privacy & Consent */}
          <div className="mb-16 bg-slate-100 dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center max-w-3xl mx-auto space-y-4">
            <span className="text-sm sm:text-base font-black uppercase text-gov-red dark:text-red-400 tracking-widest">{t('dataProtectionPrivacy')}</span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('privacyConsentTitle')}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('privacyConsentDesc')}
            </p>
          </div>

          {/* Section 6: In Physical Danger Banner */}
          <div className="p-8 bg-red-600 text-white rounded-3xl shadow-xl text-center space-y-4 max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black">{t('inPhysicalDangerTitle')}</h2>
            <p className="text-xs sm:text-sm text-red-100 max-w-xl mx-auto">
              {t('inPhysicalDangerDesc')}
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <a
                href="tel:14566"
                className="px-6 py-3 bg-white text-gov-red text-xs font-black rounded-xl hover:bg-red-50 transition-all shadow-md"
              >
                {t('call14566')}
              </a>
              <a
                href="tel:112"
                className="px-6 py-3 bg-slate-900 text-white text-xs font-black rounded-xl hover:bg-black transition-all shadow-md"
              >
                {t('call112')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
