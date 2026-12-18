import React, { useState } from 'react';
import { 
  X, 
  MessageSquare, 
  Mic, 
  PhoneCall, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  UserCheck, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { counsellingStore, CounsellingRequest } from '../../services/counsellingStore';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface CounsellingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSession: (sessionId: string) => void;
}

export const CounsellingRequestModal: React.FC<CounsellingRequestModalProps> = ({
  isOpen,
  onClose,
  onOpenSession,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [step, setStep] = useState<'form' | 'availability' | 'submitted'>('form');
  const [language, setLanguage] = useState<string>('English');
  const [commMode, setCommMode] = useState<'chat' | 'voice' | 'callback'>('chat');
  const [reason, setReason] = useState<string>('Emotional Distress');
  const [preferredTime, setPreferredTime] = useState<'now' | 'later'>('now');
  const [scheduledDate, setScheduledDate] = useState<string>('2026-09-18');
  const [scheduledTime, setScheduledTime] = useState<string>('14:00');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdRequest, setCreatedRequest] = useState<CounsellingRequest | null>(null);

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const newReq = counsellingStore.createRequest({
        userId: user?.id ? `VIC-${user.id}` : 'VIC-GUEST-1024',
        userName: user?.name || 'Anonymous Complainant',
        language,
        communicationMode: commMode,
        reason,
        preferredTime,
        scheduledTime: preferredTime === 'later' ? `${scheduledDate} at ${scheduledTime}` : undefined,
      });

      setCreatedRequest(newReq);
      setIsSubmitting(false);
      setStep('availability');
    }, 600);
  };

  const handleConnectNow = () => {
    if (createdRequest) {
      counsellingStore.acceptRequest(createdRequest.id, 'Dr. Meera Nair');
      setStep('submitted');
    }
  };

  const availableCounsellors = counsellingStore.getAvailableCounsellors();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>🧠</span> Talk to a Counsellor
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Choose how you would like to receive confidential support.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* STEP 1: FORM */}
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="space-y-6">
              {/* Preferred Language */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Preferred Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Bengali">Bengali (বাংলা)</option>
                </select>
              </div>

              {/* Preferred Communication */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Preferred Communication Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setCommMode('chat')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      commMode === 'chat'
                        ? 'bg-red-50 dark:bg-red-950/50 border-gov-red shadow-sm'
                        : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <MessageSquare className={`w-5 h-5 ${commMode === 'chat' ? 'text-gov-red' : 'text-slate-400'}`} />
                      {commMode === 'chat' && <CheckCircle2 className="w-4 h-4 text-gov-red" />}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">💬 Chat</span>
                    <span className="text-[11px] text-slate-500 leading-tight">Secure text interaction with a counsellor.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommMode('voice')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      commMode === 'voice'
                        ? 'bg-red-50 dark:bg-red-950/50 border-gov-red shadow-sm'
                        : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Mic className={`w-5 h-5 ${commMode === 'voice' ? 'text-gov-red' : 'text-slate-400'}`} />
                      {commMode === 'voice' && <CheckCircle2 className="w-4 h-4 text-gov-red" />}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">🎙️ Voice Session</span>
                    <span className="text-[11px] text-slate-500 leading-tight">Real-time voice interaction with SVI analytics.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommMode('callback')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      commMode === 'callback'
                        ? 'bg-red-50 dark:bg-red-950/50 border-gov-red shadow-sm'
                        : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <PhoneCall className={`w-5 h-5 ${commMode === 'callback' ? 'text-gov-red' : 'text-slate-400'}`} />
                      {commMode === 'callback' && <CheckCircle2 className="w-4 h-4 text-gov-red" />}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">📞 Request Callback</span>
                    <span className="text-[11px] text-slate-500 leading-tight">Ask an available counsellor to call back.</span>
                  </button>
                </div>
              </div>

              {/* Reason for Support */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Reason for Support
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red"
                >
                  <option value="Emotional Distress">Emotional Distress</option>
                  <option value="Fear / Anxiety">Fear / Anxiety</option>
                  <option value="Safety Concern">Safety Concern</option>
                  <option value="Legal Concern">Legal Concern</option>
                  <option value="Family / Personal Issue">Family / Personal Issue</option>
                  <option value="I Need Someone to Listen">I Need Someone to Listen</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Preferred Time */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Preferred Time
                </label>
                <div className="flex items-center gap-4 mb-3">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="preferredTime"
                      checked={preferredTime === 'now'}
                      onChange={() => setPreferredTime('now')}
                      className="text-gov-red focus:ring-gov-red"
                    />
                    <span>Connect Now</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="preferredTime"
                      checked={preferredTime === 'later'}
                      onChange={() => setPreferredTime('later')}
                      className="text-gov-red focus:ring-gov-red"
                    />
                    <span>Schedule Later</span>
                  </label>
                </div>

                {preferredTime === 'later' && (
                  <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mb-1">
                        <Calendar className="w-3.5 h-3.5" /> Date
                      </span>
                      <input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mb-1">
                        <Clock className="w-3.5 h-3.5" /> Time
                      </span>
                      <input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gov-red hover:bg-gov-red-hover text-white text-sm font-extrabold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Request...</span>
                  </>
                ) : (
                  <>
                    <span>Request Counselling</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: COUNSELLOR AVAILABILITY */}
          {step === 'availability' && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-extrabold text-sm">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span>🟢 3 Counsellors Available Now</span>
                </div>
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">Language: {language}</span>
              </div>

              <div className="space-y-3">
                {availableCounsellors.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gov-red/10 text-gov-red font-bold flex items-center justify-center text-sm">
                        {c.name[0]}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{c.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">🟢 Available</span>
                        </h4>
                        <p className="text-xs text-slate-500 font-medium">Languages: {c.languages.join(' • ')}</p>
                        <p className="text-[11px] text-slate-400">Specialization: {c.specialization}</p>
                      </div>
                    </div>

                    <button
                      onClick={handleConnectNow}
                      className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow transition-all shrink-0 flex items-center gap-1.5"
                    >
                      <span>Connect Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-400">
                  🔒 Counsellor profiles are anonymized to protect victim & clinical confidentiality.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: SUBMITTED CONFIRMATION */}
          {step === 'submitted' && createdRequest && (
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  ✅ Counselling Request Submitted
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Your request has been received. A counsellor will be assigned based on availability and your preferred language.
                </p>
              </div>

              {/* Summary Card */}
              <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-left max-w-md mx-auto space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-500 font-medium">Request ID:</span>
                  <span className="font-mono font-extrabold text-slate-900 dark:text-white">{createdRequest.id}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-500 font-medium">Preferred Language:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{createdRequest.language}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-500 font-medium">Communication Mode:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">{createdRequest.communicationMode}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-500 font-medium">Status:</span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                    Waiting for Counsellor
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 font-medium">Expected Response:</span>
                  <span className="font-bold text-emerald-600">&lt; 2 minutes</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenSession(createdRequest.id);
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span>Enter Counselling Session</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
