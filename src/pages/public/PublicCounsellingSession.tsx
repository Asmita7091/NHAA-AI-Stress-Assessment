import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  MessageSquare, 
  PhoneOff, 
  ShieldCheck, 
  Brain, 
  AlertTriangle, 
  Send, 
  Info,
  CheckCircle2,
  Lock,
  Clock
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { counsellingStore, CounsellingRequest } from '../../services/counsellingStore';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const PublicCounsellingSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [request, setRequest] = useState<CounsellingRequest | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [consentAudioAnalysis, setConsentAudioAnalysis] = useState(true);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  // Chat message state
  const [messages, setMessages] = useState<Array<{ sender: 'counsellor' | 'user'; text: string; timestamp: string }>>([
    {
      sender: 'counsellor',
      text: 'Hello, I am your confidential AI & clinical counsellor assistant. I am here to listen and support you. How are you feeling right now?',
      timestamp: '10:30 AM',
    },
  ]);
  const [inputText, setInputText] = useState('');

  // Load session request details
  useEffect(() => {
    if (id) {
      const req = counsellingStore.getRequestById(id);
      if (req) {
        setRequest(req);
      } else {
        const mockReq = counsellingStore.createRequest({
          userId: user?.id ? `VIC-${user.id}` : 'VIC-1024',
          userName: user?.name || 'Complainant',
          language: 'Hindi',
          communicationMode: 'voice',
          reason: 'Emotional Distress',
          preferredTime: 'now',
        });
        setRequest(mockReq);
      }
    }
  }, [id, user]);

  // Session timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      sender: 'user' as const,
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Simulate supportive response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'counsellor' as const,
          text: 'Thank you for sharing that with me. Your safety and wellbeing are our priority. Take a slow deep breath—you are in a safe space.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  const sviScore = request?.sviScore || 78;
  const riskCategory = sviScore > 80 ? 'HIGH' : sviScore > 60 ? 'MODERATE' : 'LOW';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-6xl space-y-6">
          {/* Header Bar */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center font-bold text-lg shadow-md">
                🧠
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Counselling Session</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    🟢 Connected
                  </span>
                </h1>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  Assigned: {request?.assignedCounsellorName || 'Counsellor A (Dr. Meera Nair)'} • Language: {request?.language || 'Hindi'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gov-red" />
                <span>{formatTimer(sessionSeconds)}</span>
              </div>
              <button
                onClick={() => navigate('/public/support')}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-xl shadow flex items-center gap-1.5 transition-all"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Session</span>
              </button>
            </div>
          </div>

          {/* Consent Banner */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-blue-900 dark:text-blue-200 font-semibold">
              <Lock className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Confidential session protected by NHAA trauma-informed privacy protocols.
              </span>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-200 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={consentAudioAnalysis}
                onChange={(e) => setConsentAudioAnalysis(e.target.checked)}
                className="rounded text-gov-red focus:ring-gov-red"
              />
              <span>Consent for Voice & AI Analysis</span>
            </label>
          </div>

          {/* Main Grid: Call Controls + Chat + SVI Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Call Controls & Live Chat */}
            <div className="lg:col-span-2 space-y-6">
              {/* Audio Controls Box */}
              <div className="p-6 bg-slate-900 text-white rounded-3xl shadow-xl flex flex-col items-center justify-center gap-6">
                <div className="text-center space-y-1">
                  <div className="w-20 h-20 rounded-full bg-gov-red/20 border-2 border-gov-red mx-auto flex items-center justify-center text-3xl animate-pulse">
                    🎙️
                  </div>
                  <h3 className="text-base font-bold mt-2">Voice & Audio Channel Active</h3>
                  <p className="text-xs text-slate-400">Speaker output & microphone stream established.</p>
                </div>

                {/* Call Control Buttons */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      isMuted ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>

                  <button
                    onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      !isSpeakerOn ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                    title={isSpeakerOn ? 'Mute Speaker' : 'Enable Speaker'}
                  >
                    {!isSpeakerOn ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>

                  <button
                    onClick={() => navigate('/public/support')}
                    className="w-12 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-all shadow-lg hover:scale-105"
                    title="End Call"
                  >
                    <PhoneOff className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Chat Stream */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[400px]">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-gov-red" />
                  <span>Secure Tele-Counselling Chat</span>
                </h3>

                {/* Message Scrollable Area */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3.5 rounded-2xl text-xs font-medium leading-relaxed ${
                          m.sender === 'user'
                            ? 'bg-gov-red text-white rounded-br-none'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
                    </div>
                  ))}
                </div>

                {/* Message Input Form */}
                <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type your message here..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-gov-red"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>

            {/* Right 1 Col: AI Stress Vulnerability Index (SVI) Panel */}
            <div className="space-y-6">
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                <div className="flex items-center gap-2 text-gov-red font-bold text-xs uppercase tracking-wider">
                  <Brain className="w-4 h-4" />
                  <span>AI Assessment Pipeline</span>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Stress Vulnerability Index (SVI)
                </h3>

                {/* SVI Circle Meter */}
                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-200 dark:text-slate-700"
                        strokeWidth="3"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-gov-red transition-all duration-1000"
                        strokeDasharray={`${sviScore}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{sviScore}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">out of 100</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-500">Risk Level:</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                      🟠 {riskCategory}
                    </span>
                  </div>
                </div>

                {/* Signal Breakdown */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 font-semibold">
                    <span className="text-slate-500">Speech & Pause Pattern:</span>
                    <span className="text-amber-600 font-bold">Moderate Pauses</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 font-semibold">
                    <span className="text-slate-500">Vocal Stress Level:</span>
                    <span className="text-red-600 font-bold">Elevated</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 font-semibold">
                    <span className="text-slate-500">Emotional Valence:</span>
                    <span className="text-red-600 font-bold">Distress</span>
                  </div>
                </div>

                {/* Non-diagnostic Disclaimer */}
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    AI-generated insights are intended to assist the counsellor and do not replace professional clinical judgement.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
