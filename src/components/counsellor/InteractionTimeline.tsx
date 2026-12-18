import React from 'react';
import { Mic, Brain, PhoneCall, ShieldCheck, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  iconType: 'VOICE' | 'AI' | 'COUNSELLOR' | 'SYSTEM';
}

const defaultEvents: TimelineEvent[] = [
  { id: 'ev-1', timestamp: 'Today – 10:30 AM', title: 'Voice Interaction Received', description: 'Audio prosody recording processed (18s duration)', iconType: 'VOICE' },
  { id: 'ev-2', timestamp: 'Today – 10:32 AM', title: 'AI Assessment Generated', description: 'SVI score calculated as 82/100 (High Distress Alert)', iconType: 'AI' },
  { id: 'ev-3', timestamp: 'Yesterday – 4:15 PM', title: 'Counsellor Follow-up Completed', description: 'Tele-counselling session completed by Dr. Meera Nair', iconType: 'COUNSELLOR' },
  { id: 'ev-4', timestamp: '12 Sep – 2:00 PM', title: 'Case Assigned', description: 'Assigned to Trauma & Psychological Support Division', iconType: 'SYSTEM' },
];

export const InteractionTimeline: React.FC<{ events?: TimelineEvent[] }> = ({ events = defaultEvents }) => {
  const { t } = useLanguage();

  const getIcon = (type: string) => {
    switch (type) {
      case 'VOICE': return <Mic className="w-4 h-4 text-gov-red" />;
      case 'AI': return <Brain className="w-4 h-4 text-purple-600" />;
      case 'COUNSELLOR': return <PhoneCall className="w-4 h-4 text-emerald-600" />;
      default: return <ShieldCheck className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-gov-red" />
          <span>Interaction History</span>
        </h3>
        <span className="text-xs text-slate-400 font-semibold">{events.length} Events Logged</span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {events.map((ev) => (
          <div key={ev.id} className="relative group">
            <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center group-hover:border-gov-red transition-colors">
              {getIcon(ev.iconType)}
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">{ev.title}</h4>
                <span className="text-[10px] font-mono font-semibold text-slate-400">{ev.timestamp}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {ev.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
