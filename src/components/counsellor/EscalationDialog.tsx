import React, { useState } from 'react';
import { AlertTriangle, PhoneCall, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface EscalationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  caseId?: string;
  onEscalateConfirm?: (reason: string) => void;
  onContactOfficerConfirm?: () => void;
}

export const EscalationDialog: React.FC<EscalationDialogProps> = ({
  isOpen,
  onClose,
  caseId = 'NHAA-2026-1024',
  onEscalateConfirm,
  onContactOfficerConfirm
}) => {
  const { t } = useLanguage();
  const [reason, setReason] = useState('Immediate safety concern & elevated trauma indicators observed during assessment.');
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onEscalateConfirm) onEscalateConfirm(reason);
    setConfirmed(true);
    setTimeout(() => {
      setConfirmed(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-6 relative text-slate-800 dark:text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950 text-gov-red flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Emergency Escalation Protocol
            </h3>
            <p className="text-xs text-slate-500">Case ID: <span className="font-mono font-bold text-gov-red">{caseId}</span></p>
          </div>
        </div>

        {confirmed ? (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2 text-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Escalation alert dispatched to Protection Officer.</span>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              If the assessment indicates an immediate safety concern, follow the appropriate emergency escalation protocol.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Escalation Rationale / Safety Observations</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
              ⚠️ Medical and legal intervention decisions remain with qualified professionals and law enforcement authorities.
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              {onContactOfficerConfirm && (
                <button
                  onClick={onContactOfficerConfirm}
                  type="button"
                  className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <span>Contact Officer</span>
                </button>
              )}

              <button
                onClick={handleConfirm}
                type="button"
                className="w-full sm:w-auto px-5 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Escalate Case</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
