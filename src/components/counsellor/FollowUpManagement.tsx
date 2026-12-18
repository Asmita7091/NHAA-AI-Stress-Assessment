import React, { useState } from 'react';
import { Calendar, Clock, Plus, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface FollowUpItem {
  id: string;
  caseId: string;
  date: string;
  time: string;
  type: string;
  status: 'Scheduled' | 'Completed' | 'Pending';
}

const defaultFollowups: FollowUpItem[] = [
  { id: 'f-1', caseId: 'NHAA-2026-1024', date: 'Today', time: '16:00 IST', type: 'Crisis Tele-counselling Session', status: 'Scheduled' },
  { id: 'f-2', caseId: 'NHAA-2026-1102', date: 'Today', time: '17:30 IST', type: 'Safety Plan Follow-up', status: 'Scheduled' },
  { id: 'f-3', caseId: 'NHAA-2026-1031', date: 'Tomorrow', time: '11:00 AM', type: 'Legal Aid Advisory', status: 'Pending' },
];

export const FollowUpManagement: React.FC = () => {
  const { t } = useLanguage();
  const [followups, setFollowups] = useState<FollowUpItem[]>(defaultFollowups);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [newCaseId, setNewCaseId] = useState('NHAA-2026-1024');
  const [newDate, setNewDate] = useState('2026-09-18');
  const [newTime, setNewTime] = useState('14:00');
  const [newType, setNewType] = useState('Follow-up Counselling Session');

  const handleAddFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseId || !newDate || !newTime) return;

    const newItem: FollowUpItem = {
      id: `f-${Date.now()}`,
      caseId: newCaseId,
      date: newDate,
      time: `${newTime} IST`,
      type: newType,
      status: 'Scheduled'
    };

    setFollowups(prev => [newItem, ...prev]);
    setShowScheduleForm(false);
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gov-red" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Upcoming Follow-ups
          </h3>
        </div>

        <button
          onClick={() => setShowScheduleForm(!showScheduleForm)}
          type="button"
          className="px-3 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all hover:scale-105"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule Follow-up</span>
        </button>
      </div>

      {showScheduleForm && (
        <form onSubmit={handleAddFollowup} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">Schedule New Follow-up Session</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Case ID</label>
              <input
                type="text"
                value={newCaseId}
                onChange={(e) => setNewCaseId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Session Type</label>
              <input
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Time</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowScheduleForm(false)}
              className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-gov-red text-white text-xs font-bold rounded-lg shadow-sm"
            >
              Confirm Schedule
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {followups.map((item) => (
          <div key={item.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-xs text-slate-900 dark:text-white">{item.caseId}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-extrabold">
                  {item.status}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.type}</p>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5 text-gov-red shrink-0" />
              <span>{item.date} • {item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
