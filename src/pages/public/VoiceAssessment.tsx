import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, ArrowRight, RefreshCw } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { VoiceRecorder } from '../../components/common/VoiceRecorder';
import { BackButton } from '../../components/common/BackButton';
import { analyzeVoice, calculateSVI } from '../../services/aiService';
import { SpeechAnalysisResult, SVIResult } from '../../types/ai';
import { SVIGauge } from '../../components/common/SVIGauge';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const VoiceAssessment: React.FC = () => {
  const [speechResult, setSpeechResult] = useState<SpeechAnalysisResult | null>(null);
  const [sviResult, setSviResult] = useState<SVIResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null);

  const { user } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const handleRecordingComplete = async (durationSecs: number, audioBlob?: Blob) => {
    setIsProcessing(true);
    try {
      const voiceRes = analyzeVoice(durationSecs);
      const sviRes = calculateSVI(undefined, voiceRes);

      let base64Audio = '';
      if (audioBlob) {
        try {
          const buffer = await audioBlob.arrayBuffer();
          base64Audio = btoa(String.fromCharCode(...new Uint8Array(buffer)));
        } catch (e) {
          console.warn('Failed to encode audio blob', e);
        }
      }

      // Call API for voice assessment analysis passing audioBlob
      let backendAnalysis = null;
      try {
        backendAnalysis = await api.assessments.analyzeVoice(audioBlob || 'Voice acoustic recording', language, durationSecs);
        if (backendAnalysis) {
          sviRes.sviScore = backendAnalysis.svi_score ?? sviRes.sviScore;
          sviRes.riskCategory = (backendAnalysis.risk_level || sviRes.riskCategory).toUpperCase() as any;
          if (backendAnalysis.speech_metrics) {
            voiceRes.speechMetrics = {
              ...voiceRes.speechMetrics,
              ...backendAnalysis.speech_metrics,
            };
          }
          if (backendAnalysis.transcription) {
            voiceRes.transcription = backendAnalysis.transcription;
          }
        }
      } catch (err) {
        console.warn('Backend voice assessment API unavailable, using local metrics:', err);
      }

      setSpeechResult(voiceRes);
      setSviResult(sviRes);

      // Log case file via Backend API
      let newCaseNumber = `NHAA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        const createdApiCase = await api.cases.createCase({
          case_type: 'Voice Acoustic Assessment',
          description: voiceRes.transcription || 'Voice acoustic assessment submitted.',
          audio_base64: base64Audio || undefined,
          language,
          assessment_data: backendAnalysis || {
            svi_score: sviRes.sviScore,
            risk_level: sviRes.riskCategory,
            indicators: [
              { indicator: 'fear', severity: sviRes.indicators.fear, confidence: 0.9 },
              { indicator: 'threat', severity: sviRes.indicators.threat, confidence: 0.9 },
              { indicator: 'trauma', severity: sviRes.indicators.trauma, confidence: 0.85 },
            ],
            recommendations: sviRes.recommendedServices.map(s => s.title),
            disclaimer: 'AI Assessment is an emergency triage aid.',
          },
        });
        if (createdApiCase && createdApiCase.case_number) {
          newCaseNumber = createdApiCase.case_number;
        }
      } catch (err) {
        console.warn('Backend case creation endpoint failed, saving locally:', err);
      }

      caseStore.addCase({
        id: newCaseNumber,
        victimId: user?.id || 'usr-1',
        victimName: user?.name || 'Complainant',
        victimPhone: user?.phone || '+91 98765 43210',
        language: language.toUpperCase(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'ASSESSMENT_COMPLETED',
        riskCategory: sviRes.riskCategory,
        sviScore: sviRes.sviScore,
        indicators: sviRes.indicators,
        speechMetrics: voiceRes.speechMetrics,
        narrativeText: voiceRes.transcription,
        sviDetails: sviRes,
        timeline: [
          {
            id: `t-${Date.now()}`,
            title: 'Voice Assessment Completed',
            description: `Voice prosody SVI score computed as ${sviRes.sviScore}/100.`,
            timestamp: new Date().toISOString(),
            actor: user?.name || 'Complainant',
            role: 'PUBLIC',
            status: 'ASSESSMENT_COMPLETED',
          }
        ],
        referrals: [],
        sessionNotes: [],
      }, user?.name || 'Complainant', 'PUBLIC');

      setCreatedCaseId(newCaseNumber);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-4 py-8 flex-1 max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <BackButton labelKey="backToDashboard" to="/public/dashboard" />
        </div>

        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950 text-gov-red text-xs font-bold">
            <Mic className="w-4 h-4" /> {t('voiceAssessment')}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            🎙 {t('voiceTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('voiceSubtitle')}
          </p>
        </div>

        <VoiceRecorder onRecordingComplete={handleRecordingComplete} />

        {isProcessing && (
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-gov-red animate-spin mx-auto" />
            <h4 className="text-base font-bold text-slate-900 dark:text-white">{t('processingAssessment')}</h4>
            <p className="text-xs text-slate-500">{t('voiceAssessmentDesc')}</p>
          </div>
        )}

        {speechResult && sviResult && !isProcessing && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8 animate-fadeIn">
            <div className="text-center space-y-1">
              <span className="text-xs font-extrabold text-gov-red uppercase tracking-wider">
                {t('assessmentResultTitle')}
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {t('sviCompositeScore')}
              </h2>
            </div>

            <div className="flex justify-center">
              <SVIGauge score={sviResult.sviScore} riskCategory={sviResult.riskCategory} size={180} />
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                {t('aiAssessmentSectionTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{t('speakingRate')}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{speechResult.speechMetrics.speakingRate} WPM</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{t('pausePattern')}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{speechResult.speechMetrics.pausePattern}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{t('pitchVariation')}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{speechResult.speechMetrics.pitchVariation}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{t('voiceHesitation')}</span>
                  <span className="font-bold text-amber-600">{speechResult.speechMetrics.speechHesitation}%</span>
                </div>
              </div>
            </div>

            {createdCaseId && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-300 dark:border-emerald-800 text-center">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  ✓ {t('caseLoggedId')}: <span className="font-mono text-sm">{createdCaseId}</span>
                </p>
                <button
                  onClick={() => navigate(`/public/cases/${createdCaseId}`)}
                  className="mt-2 text-xs font-extrabold text-gov-red hover:underline inline-flex items-center gap-1"
                >
                  {t('viewTrackedCase')} <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
