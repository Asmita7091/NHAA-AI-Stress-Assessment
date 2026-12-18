import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Mic, 
  MessageSquare, 
  FileEdit, 
  ArrowRight, 
  ArrowLeft, 
  Brain,
  RefreshCw
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { LanguageSelector } from '../../components/common/LanguageSelector';
import { SVIGauge } from '../../components/common/SVIGauge';
import { BackButton } from '../../components/common/BackButton';
import { analyzeText, calculateSVI } from '../../services/aiService';
import { caseStore } from '../../services/caseStore';
import { SVIResult } from '../../types/ai';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const AssessmentFlow: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const { t } = useLanguage();

  const [consentApproved, setConsentApproved] = useState({
    useInfo: false,
    aiConsent: false,
    notMedical: false,
  });

  const [safetyAnswers, setSafetyAnswers] = useState<Record<string, string>>({
    feelUnsafe: 'NO',
    afraidHarm: 'NO',
    trustedSupport: 'YES',
    threatsIntimidation: 'NO',
  });

  const [narrativeText, setNarrativeText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStateText, setProcessingStateText] = useState(t('processingAssessment'));
  const [sviResult, setSviResult] = useState<SVIResult | null>(null);
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const handleConsentSubmit = () => {
    if (consentApproved.useInfo && consentApproved.aiConsent && consentApproved.notMedical) {
      setStep(2);
    }
  };

  const handleSafetyAnswer = (questionKey: string, answer: string) => {
    setSafetyAnswers(prev => ({ ...prev, [questionKey]: answer }));
  };

  const runAiAssessment = () => {
    setIsProcessing(true);

    setTimeout(() => setProcessingStateText(t('processingAssessment')), 700);

    setTimeout(() => {
      const textResult = analyzeText(narrativeText || 'I am afraid and facing persistent harassment. I need help.');
      const result = calculateSVI(textResult, undefined, safetyAnswers);
      setSviResult(result);
      setIsProcessing(false);
      setStep(5);

      const newCaseId = `NHAA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      caseStore.addCase({
        id: newCaseId,
        victimId: user?.id || 'usr-1',
        victimName: user?.name || 'Complainant',
        victimPhone: user?.phone || '+91 98765 43210',
        language: 'English',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'ASSESSMENT_COMPLETED',
        riskCategory: result.riskCategory,
        sviScore: result.sviScore,
        indicators: result.indicators,
        narrativeText,
        sviDetails: result,
        timeline: [
          {
            id: `t-${Date.now()}`,
            title: 'AI Assessment Completed',
            description: `Multimodal SVI Score calculated as ${result.sviScore}/100 (${result.riskCategory} Risk).`,
            timestamp: new Date().toISOString(),
            actor: user?.name || 'Complainant',
            role: 'PUBLIC',
            status: 'ASSESSMENT_COMPLETED',
          }
        ],
        referrals: [],
        sessionNotes: [],
      }, user?.name || 'Complainant', 'PUBLIC');

      setCreatedCaseId(newCaseId);
    }, 2800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-4 py-8 flex-1 max-w-3xl space-y-6">
        <div className="flex items-center justify-between mb-2">
          <BackButton labelKey="backToDashboard" to="/public/dashboard" />
          <LanguageSelector />
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gov-red bg-red-100 dark:bg-red-950 px-3 py-1 rounded-full">
            {t('stepPrefix')}{step} / 5 • {t('stepGuidedAssessment')}
          </span>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('tellUsWhatHappened')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('guidedAssessmentSubtitle')}
          </p>
        </div>

        {/* Step 1: Consent */}
        {step === 1 && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <ShieldCheck className="w-8 h-8 text-gov-red shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('privacyInformedConsent')}</h3>
                <p className="text-xs text-slate-500">{t('consentDesc')}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentApproved.useInfo}
                  onChange={(e) => setConsentApproved(prev => ({ ...prev, useInfo: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 text-gov-red rounded focus:ring-gov-red"
                />
                <span>{t('consentUseInfo')}</span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentApproved.aiConsent}
                  onChange={(e) => setConsentApproved(prev => ({ ...prev, aiConsent: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 text-gov-red rounded focus:ring-gov-red"
                />
                <span>{t('consentAiAnalysis')}</span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentApproved.notMedical}
                  onChange={(e) => setConsentApproved(prev => ({ ...prev, notMedical: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 text-gov-red rounded focus:ring-gov-red"
                />
                <span>{t('consentNotMedical')}</span>
              </label>
            </div>

            <button
              onClick={handleConsentSubmit}
              disabled={!(consentApproved.useInfo && consentApproved.aiConsent && consentApproved.notMedical)}
              type="button"
              className="w-full py-3.5 bg-gov-red hover:bg-gov-red-hover disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>{t('continueToAssessment')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Assessment Mode Selection */}
        {step === 2 && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white text-center">
              {t('howCanWeHelp')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => navigate('/public/assessment/voice')}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-gov-red text-center space-y-2 transition-all hover:scale-105"
              >
                <Mic className="w-8 h-8 text-gov-red mx-auto" />
                <p className="text-sm font-bold text-slate-900 dark:text-white">🎙 {t('voiceAssessment')}</p>
                <p className="text-[11px] text-slate-500">{t('voiceAssessmentDesc')}</p>
              </button>

              <button
                type="button"
                onClick={() => navigate('/public/assessment/chat')}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-gov-red text-center space-y-2 transition-all hover:scale-105"
              >
                <MessageSquare className="w-8 h-8 text-amber-600 mx-auto" />
                <p className="text-sm font-bold text-slate-900 dark:text-white">💬 {t('chatAssessment')}</p>
                <p className="text-[11px] text-slate-500">{t('chatAssessmentDesc')}</p>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-gov-red text-center space-y-2 transition-all hover:scale-105"
              >
                <FileEdit className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-slate-900 dark:text-white">📝 {t('stepGuidedAssessment')}</p>
                <p className="text-[11px] text-slate-500">{t('startAssessmentDesc')}</p>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Safety Questions */}
        {step === 3 && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('safetyScreening')}</h3>
            <p className="text-xs text-slate-500">{t('safetyScreeningDesc')}</p>

            <div className="space-y-6">
              {[
                { id: 'feelUnsafe', q: t('qFeelUnsafe') },
                { id: 'afraidHarm', q: t('qAfraidHarm') },
                { id: 'trustedSupport', q: t('qTrustedSupport') },
                { id: 'threatsIntimidation', q: t('qThreatsIntimidation') },
              ].map((item, idx) => (
                <div key={item.id} className="space-y-2">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{idx + 1}. {item.q}</p>
                  <div className="flex items-center gap-3">
                    {['YES', 'NO'].map((ans) => (
                      <button
                        key={ans}
                        type="button"
                        onClick={() => handleSafetyAnswer(item.id, ans)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          safetyAnswers[item.id] === ans
                            ? 'bg-gov-red text-white shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        {ans === 'YES' ? t('yes') : t('no')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {t('back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
              >
                <span>{t('continueToStatement')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Text Narrative */}
        {step === 4 && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('textTitle')}</h3>
            <p className="text-xs text-slate-500">{t('textSubtitle')}</p>

            <textarea
              rows={5}
              value={narrativeText}
              onChange={(e) => setNarrativeText(e.target.value)}
              placeholder={t('placeholderNarrative')}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
            />

            {isProcessing ? (
              <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-2xl text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-gov-red animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-900 dark:text-white">{processingStateText}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={runAiAssessment}
                className="w-full py-4 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Brain className="w-5 h-5" />
                <span>{t('runAiAssessment')}</span>
              </button>
            )}
          </div>
        )}

        {/* Step 5: SVI Result Screen */}
        {step === 5 && sviResult && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8 animate-fadeIn">
            <div className="text-center space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-gov-red px-3 py-1 bg-red-100 dark:bg-red-950 rounded-full">
                {t('assessmentResultTitle')}
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {t('sviCompositeScore')}
              </h2>
              <p className="text-xs text-slate-500">{t('assessmentResultSubtitle')}</p>
            </div>

            <div className="flex flex-col items-center justify-center">
              <SVIGauge score={sviResult.sviScore} riskCategory={sviResult.riskCategory} size={200} />
              <p className="text-[11px] text-slate-400 mt-4 text-center max-w-md">
                {t('consentNotMedical')}
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('supportServicesTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/public/support')}
                  className="p-4 rounded-xl bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold flex items-center justify-between shadow-md"
                >
                  <span>🧠 {t('teleCounselling')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/public/support')}
                  className="p-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-bold flex items-center justify-between shadow-md"
                >
                  <span>⚖ {t('legalAid')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {createdCaseId && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-300 dark:border-emerald-800 text-center space-y-2">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  ✓ {t('caseLoggedId')}: <span className="font-mono text-sm">{createdCaseId}</span>
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => navigate(`/public/cases/${createdCaseId}`)}
                    className="text-xs font-extrabold text-gov-red hover:underline inline-flex items-center gap-1"
                  >
                    {t('viewTrackedCase')} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
