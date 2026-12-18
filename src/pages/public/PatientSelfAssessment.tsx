import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Activity, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Edit3, 
  ShieldCheck, 
  HelpCircle, 
  Clock, 
  Calendar, 
  FileText, 
  Loader2,
  RefreshCw
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { BackButton } from '../../components/common/BackButton';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const MOOD_OPTIONS = ['Very Happy', 'Happy', 'Neutral', 'Sad', 'Very Sad', 'Angry', 'Anxious'];
const SLEEP_HOURS_OPTIONS = ['Less than 4 hours', '4–6 hours', '6–8 hours', 'More than 8 hours'];
const SLEEP_QUALITY_OPTIONS = ['Very Good', 'Good', 'Average', 'Poor', 'Very Poor'];
const APPETITE_OPTIONS = ['Normal', 'Increased', 'Decreased'];
const CONCENTRATION_OPTIONS = ['Very Good', 'Good', 'Average', 'Poor', 'Very Poor'];
const FATIGUE_OPTIONS = ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost Always'];

const SYMPTOM_OPTIONS = [
  'Headache',
  'Restlessness',
  'Overthinking',
  'Excessive Worry',
  'Fear',
  'Irritability',
  'Mood Swings',
  'Lack of Concentration',
  'Fatigue',
  'Low Motivation',
  'Social Withdrawal',
  'Difficulty Sleeping',
  'Feeling Lonely',
  'None of the Above'
];

interface AssessmentRecord {
  id: number;
  score: number;
  category: string;
  created_at: string;
  mood: string;
  stress_level: number;
  anxiety_level: number;
  energy_level: number;
  symptoms: string[];
  main_concern: string;
}

export const PatientSelfAssessment: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resultData, setResultData] = useState<any | null>(null);
  const [history, setHistory] = useState<AssessmentRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [viewingHistoryRecord, setViewingHistoryRecord] = useState<AssessmentRecord | null>(null);

  // Form State
  const [mood, setMood] = useState<string>('');
  const [stressLevel, setStressLevel] = useState<number>(5);
  const [anxietyLevel, setAnxietyLevel] = useState<number>(5);
  const [energyLevel, setEnergyLevel] = useState<number>(5);

  const [sleepHours, setSleepHours] = useState<string>('');
  const [sleepQuality, setSleepQuality] = useState<string>('');
  const [appetite, setAppetite] = useState<string>('');
  const [concentration, setConcentration] = useState<string>('');
  const [fatigueFrequency, setFatigueFrequency] = useState<string>('');

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [mainConcern, setMainConcern] = useState<string>('');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const records = await api.assessments.getSelfAssessments();
      if (Array.isArray(records)) {
        setHistory(records);
      }
    } catch (err) {
      console.warn('Failed to load self-assessment history from API:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Step Validation logic
  const isStepValid = () => {
    switch (step) {
      case 1:
        return !!mood;
      case 2:
        return !!sleepHours && !!sleepQuality && !!appetite && !!concentration && !!fatigueFrequency;
      case 3:
        return selectedSymptoms.length > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  // Symptom Checkbox Handler with "None of the Above" Auto-Deselect
  const handleSymptomToggle = (symptom: string) => {
    if (symptom === 'None of the Above') {
      setSelectedSymptoms(['None of the Above']);
    } else {
      let updated = selectedSymptoms.filter(s => s !== 'None of the Above');
      if (updated.includes(symptom)) {
        updated = updated.filter(s => s !== symptom);
      } else {
        updated.push(symptom);
      }
      setSelectedSymptoms(updated);
    }
  };

  const handleFinalSubmit = async () => {
    setShowConfirmModal(false);
    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      mood,
      stress_level: stressLevel,
      anxiety_level: anxietyLevel,
      energy_level: energyLevel,
      sleep_hours: sleepHours,
      sleep_quality: sleepQuality,
      appetite,
      concentration,
      fatigue_frequency: fatigueFrequency,
      symptoms: selectedSymptoms,
      main_concern: mainConcern.trim(),
      additional_notes: additionalNotes.trim() || undefined,
    };

    try {
      const response = await api.assessments.createSelfAssessment(payload);
      setResultData(response);
      fetchHistory();
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to submit your assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setResultData(null);
    setViewingHistoryRecord(null);
    setMood('');
    setStressLevel(5);
    setAnxietyLevel(5);
    setEnergyLevel(5);
    setSleepHours('');
    setSleepQuality('');
    setAppetite('');
    setConcentration('');
    setFatigueFrequency('');
    setSelectedSymptoms([]);
    setMainConcern('');
    setAdditionalNotes('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <BackButton labelKey="backToDashboard" to="/public/dashboard" />
            {resultData && (
              <button
                onClick={resetForm}
                className="px-4 py-2 bg-gov-red text-white text-xs font-bold rounded-xl shadow hover:bg-gov-red-hover flex items-center gap-1.5"
              >
                + Start New Assessment
              </button>
            )}
          </div>

          {/* Header Banner */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/80 text-gov-red flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Patient Self-Assessment</h1>
                <p className="text-xs text-slate-500 font-medium">
                  Share how you are feeling today and help us understand your current mental well-being.
                </p>
              </div>
            </div>

            {!resultData && (
              <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-xs font-extrabold text-gov-red">
                Step {step} of 4
              </div>
            )}
          </div>

          {/* Error Message Alert */}
          {submitError && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/80 text-red-700 dark:text-red-300 text-xs font-bold flex items-center gap-2 border border-red-200 dark:border-red-900">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* RESULT VIEW (If Assessment Submitted or Viewing History) */}
          {(resultData || viewingHistoryRecord) ? (
            <div className="space-y-6 animate-fadeIn">
              {/* Score Display Card */}
              {(() => {
                const rec = resultData || viewingHistoryRecord;
                const categoryColor = 
                  rec.category === 'High Concern' ? 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/80 dark:border-red-900' :
                  rec.category === 'Moderate Concern' ? 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/80 dark:border-amber-900' :
                  rec.category === 'Mild Concern' ? 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/80 dark:border-blue-900' :
                  'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/80 dark:border-emerald-900';

                return (
                  <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
                    <div className="text-center space-y-2">
                      <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">
                        Your Assessment Result
                      </span>
                      <div className="inline-flex items-baseline gap-2">
                        <span className="text-5xl font-black text-slate-900 dark:text-white font-mono">{rec.score}</span>
                        <span className="text-lg font-bold text-slate-400">/ 100</span>
                      </div>
                      <div>
                        <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-extrabold border ${categoryColor}`}>
                          Category: {rec.category}
                        </span>
                      </div>
                    </div>

                    {/* Non-Medical Disclaimer */}
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/60 rounded-2xl border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200 flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
                      <p className="leading-relaxed">
                        <span className="font-extrabold">Important: </span>
                        This assessment is for informational and screening purposes only. It is not a medical diagnosis.
                      </p>
                    </div>

                    {/* High Concern Non-Alarming Alert */}
                    {rec.score > 50 && (
                      <div className="p-4 bg-red-50 dark:bg-red-950/60 rounded-2xl border border-red-300 dark:border-red-800 text-xs font-semibold text-red-900 dark:text-red-200 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 shrink-0 text-gov-red mt-0.5" />
                        <p className="leading-relaxed">
                          Your responses indicate that you may be experiencing significant stress or emotional difficulty. Consider discussing your concerns with a qualified mental-health professional.
                        </p>
                      </div>
                    )}

                    {/* General Wellness Suggestions */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                        General Wellness Suggestions
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                        {[
                          'Maintain a regular sleep schedule',
                          'Take short breaks during stressful activities',
                          'Practice breathing or relaxation exercises',
                          'Stay connected with trusted people',
                          'Maintain regular physical activity',
                          'Consider speaking with a qualified mental-health professional if concerns persist'
                        ].map((sug, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{sug}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            /* MULTI-STEP ASSESSMENT FORM */
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
              {/* Progress Bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2">
                <div 
                  className="bg-gov-red h-2 transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
                />
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* STEP 1: HOW ARE YOU FEELING TODAY? */}
                {step === 1 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">How are you feeling today?</h2>
                      <p className="text-xs text-slate-500">Please select your mood and rate your stress, anxiety, and energy levels.</p>
                    </div>

                    {/* 1. Current Mood */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        1. Current Mood *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {MOOD_OPTIONS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setMood(m)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              mood === m
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. Stress Level Slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          2. Overall Stress Level (1–10)
                        </span>
                        <span className="px-2.5 py-1 bg-red-100 dark:bg-red-950 text-gov-red rounded-lg font-mono">
                          {stressLevel} / 10 {stressLevel === 1 ? '(Very Low)' : stressLevel === 10 ? '(Very High)' : ''}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={stressLevel}
                        onChange={(e) => setStressLevel(Number(e.target.value))}
                        className="w-full accent-gov-red cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                        <span>1 = Very Low</span>
                        <span>10 = Very High</span>
                      </div>
                    </div>

                    {/* 3. Anxiety Level Slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          3. Anxiety Level (1–10)
                        </span>
                        <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-600 rounded-lg font-mono">
                          {anxietyLevel} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={anxietyLevel}
                        onChange={(e) => setAnxietyLevel(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* 4. Energy Level Slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          4. Energy Level (1–10)
                        </span>
                        <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-950 text-blue-600 rounded-lg font-mono">
                          {energyLevel} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={energyLevel}
                        onChange={(e) => setEnergyLevel(Number(e.target.value))}
                        className="w-full accent-blue-500 cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 2: SLEEP & DAILY LIFE */}
                {step === 2 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Sleep & Daily Life</h2>
                      <p className="text-xs text-slate-500">Evaluate your sleep routine, appetite, concentration, and fatigue.</p>
                    </div>

                    {/* 1. Sleep Hours */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        1. How many hours do you usually sleep? *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {SLEEP_HOURS_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSleepHours(opt)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              sleepHours === opt
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. Sleep Quality */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        2. How would you describe your sleep quality? *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {SLEEP_QUALITY_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSleepQuality(opt)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              sleepQuality === opt
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3. Appetite */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        3. How is your appetite? *
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {APPETITE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAppetite(opt)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              appetite === opt
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 4. Concentration */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        4. How is your concentration? *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {CONCENTRATION_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setConcentration(opt)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              concentration === opt
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 5. Fatigue Frequency */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        5. How often do you feel tired or exhausted? *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {FATIGUE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setFatigueFrequency(opt)}
                            className={`p-3 rounded-xl text-xs font-bold transition-all border ${
                              fatigueFrequency === opt
                                ? 'bg-gov-red text-white border-gov-red shadow-md'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: CURRENT SYMPTOMS */}
                {step === 3 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Current Symptoms</h2>
                      <p className="text-xs text-slate-500">Select all symptoms that apply to you. Choosing "None of the Above" automatically deselects others.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {SYMPTOM_OPTIONS.map((sym) => {
                        const isChecked = selectedSymptoms.includes(sym);
                        return (
                          <label
                            key={sym}
                            onClick={() => handleSymptomToggle(sym)}
                            className={`p-3.5 rounded-xl border cursor-pointer flex items-center gap-3 transition-all text-xs font-bold ${
                              isChecked
                                ? 'bg-gov-red/10 border-gov-red text-gov-red shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}}
                              className="w-4 h-4 text-gov-red rounded focus:ring-gov-red"
                            />
                            <span>{sym}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 4: REVIEW & SUBMIT */}
                {step === 4 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Review & Submit</h2>
                      <p className="text-xs text-slate-500">Please review your responses before final submission.</p>
                    </div>

                    <div className="space-y-4 text-xs font-semibold">
                      {/* Section 1 */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">1. Mood & Stress</p>
                          <p className="text-slate-600 dark:text-slate-300 mt-1">
                            Mood: <span className="font-bold text-gov-red">{mood}</span> | Stress: {stressLevel}/10 | Anxiety: {anxietyLevel}/10 | Energy: {energyLevel}/10
                          </p>
                        </div>
                        <button onClick={() => setStep(1)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 hover:bg-gov-red hover:text-white rounded-lg font-bold transition-all flex items-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                      </div>

                      {/* Section 2 */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">2. Sleep & Daily Life</p>
                          <p className="text-slate-600 dark:text-slate-300 mt-1">
                            Sleep: {sleepHours} ({sleepQuality}) | Appetite: {appetite} | Concentration: {concentration} | Fatigue: {fatigueFrequency}
                          </p>
                        </div>
                        <button onClick={() => setStep(2)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 hover:bg-gov-red hover:text-white rounded-lg font-bold transition-all flex items-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                      </div>

                      {/* Section 3 */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">3. Selected Symptoms</p>
                          <p className="text-slate-600 dark:text-slate-300 mt-1">
                            {selectedSymptoms.join(', ')}
                          </p>
                        </div>
                        <button onClick={() => setStep(3)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 hover:bg-gov-red hover:text-white rounded-lg font-bold transition-all flex items-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Button Controls */}
                <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={step === 1 || submitting}
                    onClick={() => setStep(prev => prev - 1)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 disabled:opacity-40 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>

                  {step < 4 ? (
                    <button
                      type="button"
                      disabled={!isStepValid()}
                      onClick={() => setStep(prev => prev + 1)}
                      className="px-6 py-2.5 rounded-xl bg-gov-red text-white text-xs font-extrabold hover:bg-gov-red-hover disabled:opacity-40 shadow-md flex items-center gap-1.5"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setShowConfirmModal(true)}
                      className="px-6 py-2.5 rounded-xl bg-gov-red text-white text-xs font-extrabold hover:bg-gov-red-hover shadow-lg flex items-center gap-1.5"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit Assessment</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ASSESSMENT HISTORY LIST */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <Clock className="w-4 h-4 text-gov-red" /> Assessment History
              </h3>
              <button onClick={fetchHistory} className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            {loadingHistory ? (
              <div className="p-6 text-center text-xs font-bold text-slate-400 flex justify-center items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-gov-red" /> Loading history...
              </div>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No previous self-assessments found.</p>
            ) : (
              <div className="space-y-3">
                {history.map((rec) => (
                  <div key={rec.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono font-bold text-slate-900 dark:text-white text-sm">Assessment #{rec.id}</p>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        Date: {new Date(rec.created_at).toLocaleDateString()} • Mood: {rec.mood}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="font-mono font-bold text-gov-red text-base">{rec.score}/100</span>
                        <span className="block text-[10px] font-bold text-slate-400">{rec.category}</span>
                      </div>
                      <button
                        onClick={() => setViewingHistoryRecord(rec)}
                        className="px-3.5 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white font-bold rounded-xl text-xs shadow-sm"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* CONFIRMATION DIALOG MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 max-w-md w-[92vw] sm:w-full shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950 text-gov-red flex items-center justify-center mx-auto">
              <Activity className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Are you sure you want to submit your assessment?
              </h3>
              <p className="text-xs text-slate-500">
                Your responses will be evaluated and logged confidentially in your account.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="py-2.5 bg-gov-red hover:bg-gov-red-hover text-white font-extrabold text-xs rounded-xl shadow-md"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
