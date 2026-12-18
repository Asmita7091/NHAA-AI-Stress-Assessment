import React, { useState } from 'react';
import { Lock, Save, CheckCircle2, FileText } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface CounsellorNotesProps {
  caseId?: string;
  initialNotes?: string;
  onSaveNote?: (note: string) => void;
  onUpdateCase?: () => void;
}

export const CounsellorNotes: React.FC<CounsellorNotesProps> = ({
  caseId = 'NHAA-2026-1024',
  initialNotes = '',
  onSaveNote,
  onUpdateCase
}) => {
  const { t } = useLanguage();
  const [noteText, setNoteText] = useState(initialNotes);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    if (!noteText.trim()) return;
    if (onSaveNote) onSaveNote(noteText);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-gov-red" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {t('counsellorNotes')}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
          <Lock className="w-3 h-3 text-emerald-500" />
          <span>Access Controlled</span>
        </span>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Record clinical crisis observations, safety plans, and recommended follow-up actions.
      </p>

      <textarea
        value={noteText}
        onChange={(e) => setNoteText(e.target.value)}
        rows={4}
        placeholder="Add confidential case notes..."
        className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red leading-relaxed"
      />

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Confidential note saved successfully.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          onClick={handleSave}
          type="button"
          className="px-4 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all hover:scale-105"
        >
          <Save className="w-4 h-4" />
          <span>Save Note</span>
        </button>

        {onUpdateCase && (
          <button
            onClick={onUpdateCase}
            type="button"
            className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white font-bold text-xs rounded-xl shadow transition-colors"
          >
            Update Case Status
          </button>
        )}
      </div>
    </div>
  );
};
