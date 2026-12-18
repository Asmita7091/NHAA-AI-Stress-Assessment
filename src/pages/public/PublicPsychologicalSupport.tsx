import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  Sparkles, 
  Wind, 
  Smile, 
  Frown, 
  Meh, 
  HelpCircle, 
  PhoneCall, 
  ShieldCheck, 
  Heart, 
  BookOpen, 
  Play, 
  CheckCircle2, 
  X, 
  ArrowRight, 
  Send, 
  Info,
  Lock,
  ChevronRight,
  AlertTriangle,
  Compass
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { CounsellingRequestModal } from '../../components/counselling/CounsellingRequestModal';
import { useLanguage } from '../../context/LanguageContext';

export const PublicPsychologicalSupport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Modal & Flow state
  const [isCounsellingModalOpen, setIsCounsellingModalOpen] = useState(false);
  const [activeExercise, setActiveExercise] = useState<'breathing' | 'grounding' | 'relaxation' | 'coping' | null>(null);
  const [exerciseStep, setExerciseStep] = useState(0);
  const [exerciseSeconds, setExerciseSeconds] = useState(60);
  const [exerciseTimerActive, setExerciseTimerActive] = useState(false);
  const [postExerciseFeedback, setPostExerciseFeedback] = useState<string | null>(null);

  // Wellness resource modal
  const [activeResource, setActiveResource] = useState<string | null>(null);

  // Check-in State
  const [selectedFeeling, setSelectedFeeling] = useState<string | null>(null);
  const [checkinResponse, setCheckinResponse] = useState<{ message: string; recExercise: 'breathing' | 'grounding' | 'relaxation' | 'coping' } | null>(null);



  // Timer effect for exercises
  useEffect(() => {
    let interval: any = null;
    if (exerciseTimerActive && exerciseSeconds > 0) {
      interval = setInterval(() => {
        setExerciseSeconds((prev) => prev - 1);
      }, 1000);
    } else if (exerciseSeconds === 0) {
      setExerciseTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [exerciseTimerActive, exerciseSeconds]);

  const handleStartExercise = (type: 'breathing' | 'grounding' | 'relaxation' | 'coping') => {
    setActiveExercise(type);
    setExerciseStep(0);
    setExerciseSeconds(60);
    setExerciseTimerActive(true);
    setPostExerciseFeedback(null);
  };

  const handleCheckinSelect = (feeling: string) => {
    setSelectedFeeling(feeling);
    switch (feeling) {
      case 'Stressed':
        setCheckinResponse({
          message: "It's completely okay to feel stressed right now. Taking a short break can help calm your nervous system.",
          recExercise: 'breathing',
        });
        break;
      case 'Worried':
        setCheckinResponse({
          message: "Worry can feel heavy. Focusing on what you can control in this exact moment can bring relief.",
          recExercise: 'coping',
        });
        break;
      case 'Overwhelmed':
        setCheckinResponse({
          message: "When everything feels like too much, grounding yourself in your physical surroundings helps reset your mind.",
          recExercise: 'grounding',
        });
        break;
      case 'Low':
        setCheckinResponse({
          message: "Be gentle with yourself. You don't have to carry everything all at once.",
          recExercise: 'relaxation',
        });
        break;
      default:
        setCheckinResponse({
          message: "Glad you took a moment to check in with yourself. Maintaining daily balance helps build resilience.",
          recExercise: 'breathing',
        });
        break;
    }
  };



  const resourcesData: Record<string, { title: string; desc: string; steps: string[] }> = {
    breathing: {
      title: 'Breathing & Relaxation Techniques',
      desc: 'Controlled deep breathing triggers the parasympathetic nervous system, slowing your heart rate and reducing stress hormones.',
      steps: [
        'Inhale slowly through your nose for 4 seconds.',
        'Hold your breath gently for 4 seconds.',
        'Exhale smoothly through your mouth for 4 seconds.',
        'Repeat for 3 to 5 cycles until your body settles.',
      ],
    },
    stress: {
      title: 'Managing Everyday Stress',
      desc: 'Stress is your mind and body reacting to demand or pressure. Small proactive adjustments help restore mental clarity.',
      steps: [
        'Break large tasks into smaller, achievable single steps.',
        'Limit exposure to overwhelming news or social triggers.',
        'Practice self-compassion—acknowledge that doing your best is enough.',
      ],
    },
    fear: {
      title: 'Coping With Fear & Anxiety',
      desc: 'Anxiety often projects into the future. Bringing your attention back to the present moment restores safety.',
      steps: [
        'Remind yourself: "I am safe in this present moment."',
        'Place a hand on your heart and feel your rhythmic heartbeat.',
        'Focus on tangible objects around you to anchor your awareness.',
      ],
    },
    emotions: {
      title: 'Handling Difficult Emotions',
      desc: 'Emotions are signals, not permanent states. Allowing feelings to pass without judgment prevents emotional burnout.',
      steps: [
        'Name the emotion without self-judgment (e.g., "I feel sad right now").',
        'Remember that emotions peak and fade like waves.',
        'Express your feelings through writing or talking to someone you trust.',
      ],
    },
    resilience: {
      title: 'Building Emotional Resilience',
      desc: 'Resilience is the ability to adapt to adversity and bounce back with strength over time.',
      steps: [
        'Maintain supportive connections with loved ones or counsellors.',
        'Acknowledge past hardships you have successfully overcome.',
        'Prioritize rest, hydration, and gentle physical movement.',
      ],
    },
    trauma: {
      title: 'Understanding Trauma Responses',
      desc: 'Trauma responses (fight, flight, freeze, or fawn) are automatic protective mechanisms of the nervous system.',
      steps: [
        'Recognize that your body reaction is a normal response to an abnormal event.',
        'Avoid self-blame or forcing immediate recovery.',
        'Seek trauma-informed clinical counselling when you feel ready.',
      ],
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-6xl space-y-8">
          {/* Header */}
          <div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">NHAA Emotional Wellness</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <span>🧠</span> {t('psych.pageTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              {t('psych.pageSubtitle')}
            </p>
          </div>

          {/* Privacy Banner */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center gap-3 text-xs text-blue-900 dark:text-blue-200">
            <Lock className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <span className="font-bold">Your privacy matters.</span>
              <span className="ml-1 text-blue-800 dark:text-blue-300">
                Support interactions are handled with strict confidentiality in accordance with NHAA security protocols.
              </span>
            </div>
          </div>

          {/* SECTION 1: TAKE A MOMENT (Interactive Self-Help Tools) */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="text-xl sm:text-2xl leading-none">🌿</span> {t('psych.takeAMoment')}
                </h2>
                <p className="text-xs text-slate-500">
                  Quick interactive exercises designed to calm your nervous system and restore focus.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Tool 1: Breathing */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3 hover:border-blue-500/40 transition-all">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center">
                    <Wind className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">1-Minute Breathing</h3>
                  <p className="text-xs text-slate-500 leading-tight">Guided 4-4-4 box breathing to slow your heart rate.</p>
                </div>
                <button
                  onClick={() => handleStartExercise('breathing')}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Exercise</span>
                </button>
              </div>

              {/* Tool 2: Grounding */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3 hover:border-emerald-500/40 transition-all">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">5-4-3-2-1 Grounding</h3>
                  <p className="text-xs text-slate-500 leading-tight">Anchor your senses in the present surroundings.</p>
                </div>
                <button
                  onClick={() => handleStartExercise('grounding')}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Exercise</span>
                </button>
              </div>

              {/* Tool 3: Relaxation */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3 hover:border-purple-500/40 transition-all">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Relaxation Exercise</h3>
                  <p className="text-xs text-slate-500 leading-tight">Progressive muscle relaxation to release physical stress.</p>
                </div>
                <button
                  onClick={() => handleStartExercise('relaxation')}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Exercise</span>
                </button>
              </div>

              {/* Tool 4: Coping */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3 hover:border-amber-500/40 transition-all">
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                    <Smile className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Positive Coping</h3>
                  <p className="text-xs text-slate-500 leading-tight">Guided affirmations and compassionate self-talk.</p>
                </div>
                <button
                  onClick={() => handleStartExercise('coping')}
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Exercise</span>
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 3: DAILY EMOTIONAL CHECK-IN */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>📝</span> {t('psych.dailyCheckin')}
              </h2>
              <p className="text-xs text-slate-500">How are you feeling today?</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Okay', emoji: '😊', color: 'hover:border-emerald-500' },
                { label: 'Worried', emoji: '😟', color: 'hover:border-amber-500' },
                { label: 'Stressed', emoji: '😣', color: 'hover:border-orange-500' },
                { label: 'Low', emoji: '😔', color: 'hover:border-blue-500' },
                { label: 'Overwhelmed', emoji: '😰', color: 'hover:border-red-500' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleCheckinSelect(item.label)}
                  className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                    selectedFeeling === item.label
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 shadow-sm'
                      : `bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 ${item.color}`
                  }`}
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">{item.label}</span>
                </button>
              ))}
            </div>

            {checkinResponse && (
              <div className="p-4 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 rounded-2xl text-xs space-y-3 animate-fadeIn">
                <p className="text-blue-900 dark:text-blue-200 font-semibold leading-relaxed">
                  {checkinResponse.message}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500">Recommended exercise:</span>
                  <button
                    onClick={() => handleStartExercise(checkinResponse.recExercise)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>Start Exercise</span>
                  </button>
                </div>
              </div>
            )}
          </div>



          {/* SECTION 5: WELLNESS RESOURCES */}
          <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gov-red dark:text-red-400 flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl leading-none">🎧</span> {t('psych.wellnessResources')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 mt-1 font-semibold">
                Simple, non-clinical explanations to help navigate distress and foster resilience.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Object.entries(resourcesData).map(([key, item]) => {
                let cardStyle = "bg-sky-50/90 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/80 hover:border-sky-400 dark:hover:border-sky-500";
                let iconBg = "bg-sky-100 text-sky-600 dark:bg-sky-900/80 dark:text-sky-300";
                let titleColor = "text-sky-950 dark:text-sky-100 group-hover:text-sky-600 dark:group-hover:text-sky-300";
                let arrowColor = "text-sky-500 group-hover:translate-x-1";

                if (key === 'stress') {
                  cardStyle = "bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-400 dark:hover:border-emerald-500";
                  iconBg = "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/80 dark:text-emerald-300";
                  titleColor = "text-emerald-950 dark:text-emerald-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-300";
                  arrowColor = "text-emerald-500 group-hover:translate-x-1";
                } else if (key === 'fear') {
                  cardStyle = "bg-amber-50/90 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/80 hover:border-amber-400 dark:hover:border-amber-500";
                  iconBg = "bg-amber-100 text-amber-600 dark:bg-amber-900/80 dark:text-amber-300";
                  titleColor = "text-amber-950 dark:text-amber-100 group-hover:text-amber-600 dark:group-hover:text-amber-300";
                  arrowColor = "text-amber-500 group-hover:translate-x-1";
                } else if (key === 'emotions') {
                  cardStyle = "bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800/80 hover:border-indigo-400 dark:hover:border-indigo-500";
                  iconBg = "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/80 dark:text-indigo-300";
                  titleColor = "text-indigo-950 dark:text-indigo-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-300";
                  arrowColor = "text-indigo-500 group-hover:translate-x-1";
                } else if (key === 'resilience') {
                  cardStyle = "bg-rose-50/90 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500";
                  iconBg = "bg-rose-100 text-gov-red dark:bg-rose-900/80 dark:text-rose-300";
                  titleColor = "text-rose-950 dark:text-rose-100 group-hover:text-gov-red dark:group-hover:text-rose-300";
                  arrowColor = "text-gov-red group-hover:translate-x-1";
                } else if (key === 'trauma') {
                  cardStyle = "bg-purple-50/90 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800/80 hover:border-purple-400 dark:hover:border-purple-500";
                  iconBg = "bg-purple-100 text-purple-600 dark:bg-purple-900/80 dark:text-purple-300";
                  titleColor = "text-purple-950 dark:text-purple-100 group-hover:text-purple-600 dark:group-hover:text-purple-300";
                  arrowColor = "text-purple-500 group-hover:translate-x-1";
                }

                return (
                  <div
                    key={key}
                    onClick={() => setActiveResource(key)}
                    className={`p-6 rounded-2xl border transition-all duration-200 cursor-pointer space-y-4 group shadow-sm hover:shadow-md ${cardStyle}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold shadow-sm ${iconBg}`}>
                        {key === 'breathing' && <Wind className="w-5 h-5" />}
                        {key === 'stress' && <Sparkles className="w-5 h-5" />}
                        {key === 'fear' && <ShieldCheck className="w-5 h-5" />}
                        {key === 'emotions' && <Heart className="w-5 h-5" />}
                        {key === 'resilience' && <Smile className="w-5 h-5" />}
                        {key === 'trauma' && <Brain className="w-5 h-5" />}
                      </div>
                      <ArrowRight className={`w-5 h-5 transition-transform duration-200 ${arrowColor}`} />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className={`text-sm sm:text-base font-black tracking-tight transition-colors ${titleColor}`}>
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 6: I NEED SOMEONE TO LISTEN (PATHWAY TO COUNSELLOR) */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gov-red/10 text-gov-red flex items-center justify-center font-bold text-xl">
                💬
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {t('psych.someoneToListen')}
                </h3>
                <p className="text-xs text-slate-500">
                  Sometimes you just need someone to listen. Connect directly with a trained clinical counsellor.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCounsellingModalOpen(true)}
              className="px-6 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-2xl shadow-md transition-all shrink-0 flex items-center gap-2 hover:scale-[1.02]"
            >
              <span>Get Human Support</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* SECTION 7: NEED IMMEDIATE HELP? (CRISIS SECTION) */}
          <div className="p-6 bg-red-50 dark:bg-red-950/70 rounded-3xl border border-red-200 dark:border-red-900 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-red-900 dark:text-red-200">
                  Need Immediate Help?
                </h4>
                <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                  If you are in immediate danger or need urgent assistance, get human support now.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="tel:14566"
                className="px-4 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow transition-all flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call 14566</span>
              </a>

              <button
                onClick={() => navigate('/emergency')}
                className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-extrabold rounded-xl shadow transition-colors"
              >
                <span>Emergency Help</span>
              </button>

              <button
                onClick={() => setIsCounsellingModalOpen(true)}
                className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-red-300 text-gov-red text-xs font-extrabold rounded-xl shadow transition-colors"
              >
                <span>Talk to a Counsellor</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* INTERACTIVE EXERCISE MODAL */}
      {activeExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 text-center">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white capitalize">
                🌿 {activeExercise} Exercise
              </h3>
              <button
                onClick={() => setActiveExercise(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Exercise Animation / Instruction View */}
            {activeExercise === 'breathing' && (
              <div className="py-6 space-y-6">
                <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                  <div className={`absolute inset-0 rounded-full bg-blue-500/20 transition-all duration-[4000ms] ${exerciseSeconds % 8 < 4 ? 'scale-125 bg-blue-500/30' : 'scale-90 bg-blue-400/10'}`} />
                  <div className="relative z-10 font-mono text-2xl font-black text-blue-600 dark:text-blue-400">
                    {exerciseSeconds % 8 < 4 ? 'Inhale 🌬️' : 'Exhale 💨'}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-slate-500 font-medium">Breathe smoothly and let go of tension.</p>
                  <p className="font-mono text-xs font-bold text-slate-400">Time remaining: {exerciseSeconds}s</p>
                </div>
              </div>
            )}

            {activeExercise === 'grounding' && (
              <div className="py-4 space-y-4 text-xs text-left">
                <p className="font-bold text-slate-700 dark:text-slate-300">Acknowledge your surroundings step-by-step:</p>
                <div className="space-y-2">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">👀 <strong>5 things</strong> you can see around you right now</div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">✋ <strong>4 things</strong> you can physically touch</div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">👂 <strong>3 things</strong> you can hear in the environment</div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">👃 <strong>2 things</strong> you can smell</div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">👅 <strong>1 thing</strong> you can taste</div>
                </div>
              </div>
            )}

            {(activeExercise === 'relaxation' || activeExercise === 'coping') && (
              <div className="py-4 space-y-4 text-xs text-left">
                <p className="font-bold text-slate-700 dark:text-slate-300">Follow these quiet steps:</p>
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                  <p>1. Unclench your jaw and drop your shoulders away from your ears.</p>
                  <p>2. Rest your hands gently on your lap and close your eyes if comfortable.</p>
                  <p>3. Silently repeat: <em>"I am doing the best I can, and that is enough."</em></p>
                </div>
              </div>
            )}

            {/* Post-Exercise Feedback */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-bold text-slate-500">How do you feel now?</span>
              <div className="flex justify-center gap-2">
                {['Better', 'Same', 'Need more support'].map((fb) => (
                  <button
                    key={fb}
                    onClick={() => {
                      setPostExerciseFeedback(fb);
                      if (fb === 'Need more support') {
                        setActiveExercise(null);
                        setIsCounsellingModalOpen(true);
                      } else {
                        setTimeout(() => setActiveExercise(null), 800);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      postExerciseFeedback === fb
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {fb}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setActiveExercise(null)}
              className="w-full py-3 bg-slate-900 dark:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow"
            >
              Complete Activity
            </button>
          </div>
        </div>
      )}

      {/* WELLNESS RESOURCE DETAIL MODAL */}
      {activeResource && resourcesData[activeResource] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                🎧 {resourcesData[activeResource].title}
              </h3>
              <button
                onClick={() => setActiveResource(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {resourcesData[activeResource].desc}
            </p>

            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Key Takeaways:</h4>
              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {resourcesData[activeResource].steps.map((st, i) => (
                  <div key={i} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setActiveResource(null)}
              className="w-full py-3 bg-blue-600 text-white text-xs font-extrabold rounded-xl shadow"
            >
              Close Resource
            </button>
          </div>
        </div>
      )}

      {/* Counselling Modal Connection */}
      <CounsellingRequestModal
        isOpen={isCounsellingModalOpen}
        onClose={() => setIsCounsellingModalOpen(false)}
        onOpenSession={(sessionId) => {
          setIsCounsellingModalOpen(false);
          navigate(`/public/counselling/session/${sessionId}`);
        }}
      />

      <Footer />
    </div>
  );
};
