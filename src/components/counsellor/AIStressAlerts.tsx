import React from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface StressAlertItem {
  id: string;
  anonymizedVictimId: string;
  language: string;
  sviPercent: number;
  emotionalState: string;
  priority: 'High' | 'Medium' | 'Low';
  lastInteraction: string;
}

const defaultAlerts: StressAlertItem[] = [
  { id: 'NHAA-2026-1024', anonymizedVictimId: 'VIC-1024', language: 'Hindi', sviPercent: 82, emotionalState: 'Distress', priority: 'High', lastInteraction: 'Today – 10:30 AM' },
  { id: 'NHAA-2026-1031', anonymizedVictimId: 'VIC-1031', language: 'Bengali', sviPercent: 67, emotionalState: 'Fear', priority: 'Medium', lastInteraction: 'Today – 09:15 AM' },
  { id: 'NHAA-2026-1045', anonymizedVictimId: 'VIC-1045', language: 'English', sviPercent: 41, emotionalState: 'Neutral', priority: 'Low', lastInteraction: 'Yesterday – 04:20 PM' },
];

interface AIStressAlertsProps {
  alerts?: StressAlertItem[];
  onViewCase: (caseId: string) => void;
}

export const AIStressAlerts: React.FC<AIStressAlertsProps> = ({
  alerts = defaultAlerts,
  onViewCase
}) => {
  const { t } = useLanguage();

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-gov-red dark:text-red-300 text-xs font-bold mb-1">
            <AlertOctagon className="w-3.5 h-3.5 animate-pulse" />
            <span>Real-time Triage Alerts</span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('counsellor.stressAlerts')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cases requiring counsellor attention based on AI-detected distress indicators.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
              <th className="py-3 px-4">Case ID</th>
              <th className="py-3 px-4">Victim ID</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">SVI Score</th>
              <th className="py-3 px-4">Emotional State</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Last Contact</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
            {alerts.map((item, idx) => (
              <motion.tr
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors"
              >
                <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">{item.id}</td>
                <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">{item.anonymizedVictimId}</td>
                <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{item.language}</td>
                <td className="py-3.5 px-4 font-mono font-bold text-gov-red">{item.sviPercent}%</td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-extrabold">
                    {item.emotionalState}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black ${
                    item.priority === 'High' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' :
                    item.priority === 'Medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${
                      item.priority === 'High' ? 'bg-red-600 animate-pulse' :
                      item.priority === 'Medium' ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`}></span>
                    {item.priority}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{item.lastInteraction}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    onClick={() => onViewCase(item.id)}
                    type="button"
                    className="px-3 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-sm inline-flex items-center gap-1 transition-all hover:scale-105 cursor-pointer"
                  >
                    <span>View Case</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
