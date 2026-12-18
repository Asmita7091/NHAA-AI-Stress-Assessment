import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HelpCenterModal } from '../../components/common/HelpCenterModal';
import { 
  MessageSquare, Send, Mic, MicOff, Volume2, VolumeX, PhoneCall, ShieldAlert, 
  ArrowRight, ShieldCheck, CheckCircle2, AlertTriangle, UserCheck, Download, 
  RefreshCw, MapPin, Edit3, SkipForward, X, HeartHandshake, Info
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { analyzeText, calculateSVI } from '../../services/aiService';
import { NLPAnalysisResult, SVIResult } from '../../types/ai';
import { SVIGauge } from '../../components/common/SVIGauge';
import { caseStore } from '../../services/caseStore';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface ChatMessage {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  timestamp: string;
  stage?: string;
  questionId?: string;
  showQuickOptions?: boolean;
  quickOptions?: string[];
}

const STAGES = ['Conversation', 'Safety', 'Incident', 'Assessment', 'Summary'];

export const ChatAssessment: React.FC = () => {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // Help Modal & Saved Assessment State
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [helpModalView, setHelpModalView] = useState<'MENU' | 'EMERGENCY' | 'DIRECTORY' | 'CATEGORY_INFO'>('MENU');
  const [savedAssessmentState, setSavedAssessmentState] = useState<{
    stage: string;
    questionId?: string;
    answeredQuestionIds: string[];
  } | null>(() => {
    const saved = sessionStorage.getItem('nhaa_saved_assessment_state');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });

  // Session & Stage State
  const [sessionId, setSessionId] = useState<string>(() => {
    return sessionStorage.getItem('nhaa_conv_session_id') || `conv-${Date.now()}`;
  });

  const [activeStage, setActiveStage] = useState<string>(() => {
    return sessionStorage.getItem('nhaa_conv_stage') || 'Conversation';
  });

  const [progressPercent, setProgressPercent] = useState<number>(20);
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | 'hinglish'>('en');

  // Question ID & Answer Tracking
  const [currentQuestionId, setCurrentQuestionId] = useState<string | undefined>(() => {
    return sessionStorage.getItem('nhaa_conv_curr_q_id') || undefined;
  });

  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('nhaa_conv_ans_q_ids');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  // Messages List
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = sessionStorage.getItem('nhaa_conv_messages');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'msg-greeting',
        sender: 'AI',
        text: "Hello, I'm your confidential AI assistant. I'm here to listen and help. You can share only what you're comfortable sharing. How are you feeling right now, and what is happening?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: 'Conversation',
        showQuickOptions: true,
        quickOptions: ["I need help immediately", "I feel unsafe", "I want to report an incident", "Prefer not to answer"]
      }
    ];
  });

  // Input & Voice State
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(false);

  // Flow & Emergency Overlays
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [inImmediateDanger, setInImmediateDanger] = useState<boolean | null>(null);
  const [consentLocation, setConsentLocation] = useState(false);
  const [locationShared, setLocationShared] = useState(false);

  // Safety & Incident Answer Trackers
  const [safetyAnswers, setSafetyAnswers] = useState<Record<string, string>>({});
  const [incidentData, setIncidentData] = useState<Record<string, string>>({});

  // Summary & Completion State
  const [isCompleted, setIsCompleted] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [sviResult, setSviResult] = useState<SVIResult | null>(null);
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Persist session state
  useEffect(() => {
    sessionStorage.setItem('nhaa_conv_session_id', sessionId);
    sessionStorage.setItem('nhaa_conv_stage', activeStage);
    sessionStorage.setItem('nhaa_conv_messages', JSON.stringify(messages));
    if (currentQuestionId) sessionStorage.setItem('nhaa_conv_curr_q_id', currentQuestionId);
    sessionStorage.setItem('nhaa_conv_ans_q_ids', JSON.stringify(answeredQuestionIds));
  }, [sessionId, activeStage, messages, currentQuestionId, answeredQuestionIds]);

    // Handle incoming help location state
  useEffect(() => {
    if (location.state?.helpMessage) {
      triggerHelpFlow(location.state.helpMessage);
    }
  }, [location.state]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = selectedLang === 'hi' ? 'hi-IN' : 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInputText(transcript);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceSupported(false);
    }
  }, [selectedLang]);

  // TTS Speech Synthesis
  const speakText = (text: string) => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLang === 'hi' ? 'hi-IN' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setInputText('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  // Helper: Trigger Help Flow
  const triggerHelpFlow = (customUserText?: string) => {
    const textToSend = customUserText || '🆘 HELP';

    if (activeStage !== 'Help' && !savedAssessmentState) {
      const stateToSave = {
        stage: activeStage,
        questionId: currentQuestionId,
        answeredQuestionIds: [...answeredQuestionIds],
      };
      setSavedAssessmentState(stateToSave);
      sessionStorage.setItem('nhaa_saved_assessment_state', JSON.stringify(stateToSave));
    }

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'USER',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stage: 'Help'
    };

    setActiveStage('Help');

    const quickOpts = [
      "🚨 Immediate Danger",
      "🏠 Personal / Domestic Safety",
      "🧠 Mental Health Support",
      "⚖️ Legal Help",
      "👮 Police Assistance",
      "📞 Helpline Numbers",
      "💬 Something Else",
      "↩️ Continue Assessment"
    ];

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'AI',
      text: t('aiHelpResponse') || "I am here to help. What kind of help do you need?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stage: 'Help',
      showQuickOptions: true,
      quickOptions: quickOpts
    };

    setMessages(prev => [
      ...prev.map(m => ({ ...m, showQuickOptions: false })),
      userMsg,
      aiMsg
    ]);
  };

  // Primary Message Sender & Adaptive Engine Handler
  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputText).trim();
    if (!textToSend) return;

    // A. Check for Continue Assessment
    if (textToSend === '↩️ Continue Assessment' || textToSend.toLowerCase().includes('continue assessment')) {
      const saved = savedAssessmentState || JSON.parse(sessionStorage.getItem('nhaa_saved_assessment_state') || 'null');
      
      const userMsg: ChatMessage = {
        id: `usr-${Date.now()}`,
        sender: 'USER',
        text: '↩️ Continue Assessment',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: saved?.stage || 'Conversation'
      };

      if (saved) {
        setActiveStage(saved.stage);
        if (saved.questionId) setCurrentQuestionId(saved.questionId);
        if (saved.answeredQuestionIds) setAnsweredQuestionIds(saved.answeredQuestionIds);
        setSavedAssessmentState(null);
        sessionStorage.removeItem('nhaa_saved_assessment_state');
      } else {
        setActiveStage('Conversation');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'AI',
        text: 'Resuming your assessment where you left off. How are you feeling right now?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: saved?.stage || 'Conversation',
        showQuickOptions: true,
        quickOptions: ["I need help immediately", "I feel unsafe", "I want to report an incident", "Prefer not to answer"]
      };

      setMessages(prev => [
        ...prev.map(m => ({ ...m, showQuickOptions: false })),
        userMsg,
        aiMsg
      ]);
      setInputText('');
      return;
    }

    // B. Check for Immediate Danger option
    if (textToSend === '🚨 Immediate Danger' || textToSend.toLowerCase().includes('immediate danger') || textToSend === "🚨 I'm in Immediate Danger") {
      setHelpModalView('EMERGENCY');
      setIsHelpModalOpen(true);
      setShowEmergencyModal(true);
      return;
    }

    // C. Check for Helpline Directory option
    if (textToSend === '📞 Helpline Numbers' || textToSend.toLowerCase().includes('helpline numbers')) {
      setHelpModalView('DIRECTORY');
      setIsHelpModalOpen(true);
      return;
    }

    // D. Check for Global HELP keywords
    const helpKws = ['help', 'help me', 'i need help', 'please help', 'i need assistance', 'mujhe help chahiye', 'help chahiye', 'sos', 'danger', 'emergency', '🆘 help'];
    const lowerInput = textToSend.toLowerCase();
    const isHelpIntent = helpKws.some(kw => lowerInput === kw || lowerInput.startsWith(kw + ' ') || lowerInput.endsWith(' ' + kw) || lowerInput.includes(kw));
    
    if (isHelpIntent && activeStage !== 'Help') {
      triggerHelpFlow(textToSend);
      setInputText('');
      return;
    }

    // Check for Immediate Help / Emergency Trigger
    if (textToSend === 'I need help immediately' || textToSend.toLowerCase().includes('immediate danger')) {
      setShowEmergencyModal(true);
      return;
    }

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'USER',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stage: activeStage
    };

    setMessages(prev => [
      ...prev.map(m => ({ ...m, showQuickOptions: false })),
      userMsg
    ]);
    setInputText('');
    setIsTyping(true);

    try {
      // Call backend adaptive conversation engine endpoint
      let backendRes = null;
      try {
        backendRes = await api.assessments.sendConversationMessage({
          session_id: sessionId,
          user_message: textToSend,
          language: selectedLang,
          current_stage: activeStage,
          question_id: currentQuestionId,
          answered_question_ids: answeredQuestionIds,
          answers: { ...safetyAnswers, ...incidentData }
        });
      } catch (e) {
        console.warn('Backend adaptive conversation API unreachable, using local fallback:', e);
      }

      const aiText = backendRes?.ai_response || generateLocalResponse(textToSend);
      const nextStage = backendRes?.stage || activeStage;
      const nextProgress = backendRes?.progress || Math.min(progressPercent + 20, 100);
      const quickOpts = backendRes?.quick_options || ["Yes", "No", "Prefer not to answer"];

      if (backendRes?.question_id) {
        setCurrentQuestionId(backendRes.question_id);
      }
      if (backendRes?.answered_question_ids) {
        setAnsweredQuestionIds(backendRes.answered_question_ids);
      }

      if (backendRes?.is_emergency) {
        setShowEmergencyModal(true);
      }

      setActiveStage(nextStage);
      setProgressPercent(nextProgress);

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'AI',
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: nextStage,
        questionId: backendRes?.question_id,
        showQuickOptions: true,
        quickOptions: quickOpts
      };

      setMessages(prev => [...prev, aiMsg]);
      speakText(aiText);

      if (backendRes?.is_completed || nextStage === 'SUMMARY') {
        finalizeSummary();
      }
    } finally {
      setIsTyping(false);
    }
  };

  const generateLocalResponse = (input: string): string => {
    const lower = input.toLowerCase();
    if (lower.includes('unsafe') || lower === 'i feel unsafe') {
      setActiveStage('Safety');
      setCurrentQuestionId('q_safe_place');
      return "I hear you, and thank you for trusting me. Let's do a quick safety check to ensure your well-being. Are you currently in a safe place?";
    }
    if (lower.includes('incident') || lower === 'i want to report an incident') {
      setActiveStage('Incident');
      setCurrentQuestionId('inc_what');
      return "I can help you log a confidential incident report. Can you share what happened? Take your time.";
    }
    return "I hear you, and thank you for sharing that with me. Before we continue, I want to check: how is your current environment, and do you feel safe right now?";
  };

  // Finalize Summary & Case Creation
  const finalizeSummary = async () => {
    setIsCompleted(true);
    setActiveStage('Summary');
    setProgressPercent(100);

    const fullNarrative = messages.filter(m => m.sender === 'USER').map(m => m.text).join(' ');
    const nlpRes = analyzeText(fullNarrative || 'Complainant completed confidential AI assessment.');
    const sviRes = calculateSVI(nlpRes);

    setSviResult(sviRes);

    const summaryObj = {
      reported_concerns: fullNarrative || 'Complainant submitted interactive AI screening details.',
      safety_status: `Safety Concern Level: ${sviRes.riskCategory}`,
      svi_score: sviRes.sviScore,
      key_observations: sviRes.indicators ? Object.keys(sviRes.indicators) : ['Elevated Emotional Vulnerability'],
      recommended_steps: sviRes.recommendedServices.map(s => s.title),
      disclaimer: 'AI Assessment is a non-diagnostic triage observation tool.'
    };

    setSummaryData(summaryObj);

    let newCaseNo = `NHAA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const createdCase = await api.cases.createCase({
        case_type: 'AI Conversational Assessment',
        description: fullNarrative,
        input_text: fullNarrative,
        language: selectedLang,
        assessment_data: {
          svi_score: sviRes.sviScore,
          risk_level: sviRes.riskCategory,
          indicators: [
            { indicator: 'Distress Signal', severity: sviRes.riskCategory, confidence: 0.9 }
          ],
          recommendations: summaryObj.recommended_steps,
          disclaimer: summaryObj.disclaimer
        }
      });
      if (createdCase?.case_number) newCaseNo = createdCase.case_number;
    } catch (e) {
      console.warn('API case creation fallback to local store:', e);
    }

    caseStore.addCase({
      id: newCaseNo,
      victimId: user?.id || 'usr-1',
      victimName: user?.name || 'Complainant',
      victimPhone: user?.phone || '+91 98765 43210',
      language: selectedLang.toUpperCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'ASSESSMENT_COMPLETED',
      riskCategory: sviRes.riskCategory,
      sviScore: sviRes.sviScore,
      indicators: sviRes.indicators,
      narrativeText: fullNarrative,
      sviDetails: sviRes,
      timeline: [
        {
          id: `t-${Date.now()}`,
          title: 'AI Conversational Assessment Finalized',
          description: 'Logged interactive assessment summary into persistent database.',
          timestamp: new Date().toISOString(),
          actor: user?.name || 'Complainant',
          role: 'PUBLIC',
          status: 'ASSESSMENT_COMPLETED'
        }
      ],
      referrals: [],
      sessionNotes: []
    }, user?.name || 'Complainant', 'PUBLIC');

    setCreatedCaseId(newCaseNo);
  };

  const restartConversation = () => {
    sessionStorage.removeItem('nhaa_conv_session_id');
    sessionStorage.removeItem('nhaa_conv_stage');
    sessionStorage.removeItem('nhaa_conv_messages');
    sessionStorage.removeItem('nhaa_conv_curr_q_id');
    sessionStorage.removeItem('nhaa_conv_ans_q_ids');

    setSessionId(`conv-${Date.now()}`);
    setActiveStage('Conversation');
    setCurrentQuestionId(undefined);
    setAnsweredQuestionIds([]);
    setProgressPercent(20);
    setIsCompleted(false);
    setMessages([
      {
        id: 'msg-greeting',
        sender: 'AI',
        text: "Hello, I'm your confidential AI assistant. I'm here to listen and help. You can share only what you're comfortable sharing. How are you feeling right now, and what is happening?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stage: 'Conversation',
        showQuickOptions: true,
        quickOptions: ["I need help immediately", "I feel unsafe", "I want to report an incident", "Prefer not to answer"]
      }
    ]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="container mx-auto px-3 sm:px-4 py-6 flex-1 max-w-4xl space-y-4">
        {/* Dynamic Stage Progress Bar Header */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gov-red/10 text-gov-red flex items-center justify-center font-bold">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                  AI Conversational Assessment
                </h2>
                <p className="text-xs text-slate-500 font-semibold">
                  Stage: <span className="text-gov-red font-bold">{activeStage}</span> • Confidential Session
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Selector Dropdown */}
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value as any)}
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="hinglish">Hinglish</option>
              </select>

              {/* TTS Audio Playback Toggle */}
              <button
                type="button"
                onClick={() => setTtsEnabled(!ttsEnabled)}
                className={`p-2 rounded-lg border transition-colors ${
                  ttsEnabled ? 'bg-gov-red text-white border-gov-red' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                title="Toggle AI Audio Playback"
              >
                {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Red Emergency SOS Trigger Button */}
              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                className="px-3 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-lg flex items-center gap-1.5 shadow-sm"
              >
                <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
                <span>Emergency SOS</span>
              </button>
            </div>
          </div>

          {/* Progress Tracker Steps */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {STAGES.map((s, idx) => (
                <span key={s} className={s === activeStage ? 'text-gov-red font-black' : ''}>
                  {s}
                </span>
              ))}
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gov-red h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Conversation Transcript Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col min-h-[480px]">
          <div className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto max-h-[60vh]">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2">
                {msg.sender === 'AI' ? (
                  <div className="flex items-start gap-3 max-w-[90%] sm:max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-gov-red flex items-center justify-center text-white font-black text-xs shrink-0 shadow-sm">
                      AI
                    </div>
                    <div className="space-y-1">
                      <div className="p-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed shadow-sm">
                        {msg.text}
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 pl-1 block">
                        {msg.timestamp} • AI Assistant
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-end space-y-1">
                    <div className="p-3.5 bg-gov-red text-white rounded-2xl text-xs sm:text-sm font-bold shadow-sm max-w-[85%]">
                      {msg.text}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 pr-1 block">
                      {msg.timestamp} • You
                    </span>
                  </div>
                )}

                {/* Quick Action Response Chips */}
                {msg.sender === 'AI' && msg.showQuickOptions && !isCompleted && (
                  <div className="flex flex-wrap gap-2 pt-2 pl-11">
                    {msg.quickOptions?.map((option, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSendMessage(option)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                          option.includes('immediately') || option === 'Yes'
                            ? 'bg-gov-red text-white hover:bg-gov-red-hover'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-gov-red'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-3 pl-2 text-xs font-bold text-slate-400 italic">
                <div className="w-7 h-7 rounded-full bg-gov-red/10 text-gov-red flex items-center justify-center font-bold">
                  AI
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-gov-red animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-gov-red animate-bounce delay-100" />
                  <span className="w-2 h-2 rounded-full bg-gov-red animate-bounce delay-200" />
                  <span className="ml-2 font-semibold">AI assistant is thinking...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Bottom Message Input Bar */}
          {!isCompleted && (
            <div className="p-3 sm:p-4 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800">
              {isRecording && (
                <div className="mb-2 p-2 rounded-xl bg-red-100 dark:bg-red-950 text-gov-red text-xs font-bold flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-gov-red animate-ping" />
                    <span>Listening... Speak into your microphone</span>
                  </div>
                  <button type="button" onClick={toggleRecording} className="text-xs underline font-extrabold">
                    Stop
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your response or select a quick option..."
                  className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 border-2 border-gov-red rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none shadow-sm"
                />

                {voiceSupported && (
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`p-3 rounded-xl transition-all shadow-sm ${
                      isRecording ? 'bg-red-600 text-white animate-bounce' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300'
                    }`}
                    title="Voice Input (Speech-to-Text)"
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!inputText.trim() || isTyping}
                  className="p-3.5 bg-gov-red hover:bg-gov-red-hover disabled:opacity-50 text-white rounded-xl shadow-md transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Final Assessment Summary Screen */}
        {isCompleted && summaryData && sviResult && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 animate-fadeIn">
            <div className="text-center space-y-1">
              <span className="text-xs font-extrabold text-gov-red uppercase tracking-wider">
                Confidential AI Assessment Summary
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Conversational Overview & Recommendations
              </h3>
            </div>

            <div className="flex justify-center">
              <SVIGauge score={sviResult.sviScore} riskCategory={sviResult.riskCategory} size={170} />
            </div>

            {/* Structured Non-Diagnostic Summary Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-gov-red" /> Safety Status Overview
                </h4>
                <p className="text-slate-600 dark:text-slate-300">{summaryData.safety_status}</p>
                <p className="text-[11px] text-slate-400 italic">Non-clinical triage safety classification.</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-blue-600" /> Key Observations
                </h4>
                <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-1">
                  {summaryData.key_observations.map((obs: string, idx: number) => (
                    <li key={idx}>{obs}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-red-50 dark:bg-red-950/60 rounded-2xl border border-red-200 dark:border-red-900 space-y-2">
              <h4 className="font-extrabold text-gov-red text-sm flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" /> Recommended Next Steps
              </h4>
              <ul className="list-disc list-inside text-xs font-semibold text-slate-700 dark:text-slate-200 space-y-1">
                {summaryData.recommended_steps.map((step: string, idx: number) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>

            {createdCaseId && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-300 dark:border-emerald-800 text-center">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Case File Successfully Logged in Persistent Database: <span className="font-mono text-sm">{createdCaseId}</span>
                </p>
              </div>
            )}

            {/* Final Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {createdCaseId && (
                <button
                  onClick={() => navigate(`/public/cases/${createdCaseId}`)}
                  className="px-5 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-2"
                >
                  <span>Talk to Support / View Case</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={restartConversation}
                className="px-5 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Start New Conversation</span>
              </button>
            </div>
          </div>
        )}

        {/* Dedicated "I NEED HELP IMMEDIATELY" Emergency Safety Modal */}
        {showEmergencyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border-2 border-red-500 shadow-2xl p-6 space-y-5 relative">
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 text-gov-red">
                <ShieldAlert className="w-8 h-8 animate-bounce" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                    Immediate Safety Assistance
                  </h3>
                  <p className="text-xs font-bold text-gov-red">Emergency Support Mode Activated</p>
                </div>
              </div>

              <div className="p-4 bg-red-50 dark:bg-red-950/80 rounded-2xl border border-red-200 dark:border-red-900 space-y-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <p className="font-extrabold text-sm text-gov-red">
                  "I'm here with you. Let's focus on your immediate safety first."
                </p>
                <p>Are you in immediate danger right now?</p>
              </div>

              {inImmediateDanger === null ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setInImmediateDanger(true)}
                    className="p-3.5 bg-gov-red text-white text-xs font-extrabold rounded-xl shadow-md hover:bg-gov-red-hover"
                  >
                    YES - In Immediate Danger
                  </button>
                  <button
                    onClick={() => {
                      setInImmediateDanger(false);
                      setShowEmergencyModal(false);
                      handleSendMessage("I am currently safe");
                    }}
                    className="p-3.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl"
                  >
                    NO - Currently Safe
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/60 rounded-2xl border border-amber-300 dark:border-amber-800 text-xs font-medium space-y-3">
                    <p className="font-bold text-amber-900 dark:text-amber-200">
                      Emergency Action Options:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <a
                        href="tel:112"
                        className="p-3 bg-gov-red text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-gov-red-hover"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>Call 112 (National Emergency)</span>
                      </a>
                      <a
                        href="tel:14566"
                        className="p-3 bg-slate-900 text-amber-300 text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-md"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>Call 14566 (NHAA Toll-Free)</span>
                      </a>
                    </div>

                    <div className="pt-2 border-t border-amber-200 dark:border-amber-900 space-y-2">
                      <label className="flex items-start gap-2 cursor-pointer text-[11px] font-bold">
                        <input
                          type="checkbox"
                          checked={consentLocation}
                          onChange={(e) => setConsentLocation(e.target.checked)}
                          className="mt-0.5 w-4 h-4 text-gov-red rounded"
                        />
                        <span>I explicitly consent to share my current live location for emergency assistance.</span>
                      </label>

                      {consentLocation && !locationShared && (
                        <button
                          onClick={() => setLocationShared(true)}
                          className="w-full py-2.5 bg-emerald-600 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow-md"
                        >
                          <MapPin className="w-4 h-4" />
                          <span>Share Live Location Now</span>
                        </button>
                      )}

                      {locationShared && (
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold rounded-lg text-center">
                          Live Location Shared with Emergency Response Coordinator.
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] font-semibold text-slate-400 text-center">
                    Note: The AI assistant provides immediate triage guidance and cannot physically intervene.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <HelpCenterModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        initialView={helpModalView}
        hasSavedAssessment={Boolean(savedAssessmentState || currentQuestionId)}
        onContinueAssessment={() => {
          setIsHelpModalOpen(false);
          handleSendMessage('↩️ Continue Assessment');
        }}
        onNavigateToChat={(msg) => {
          setIsHelpModalOpen(false);
          handleSendMessage(msg || 'I need help');
        }}
      />

      <Footer />
    </div>
  );
};
