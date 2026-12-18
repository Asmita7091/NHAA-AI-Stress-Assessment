import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Brain, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface StressDataPoint {
  category: 'Low' | 'Moderate' | 'High' | 'Critical';
  count: number;
  color: string;
}

const defaultData: StressDataPoint[] = [
  { category: 'Low', count: 12, color: '#10B981' },
  { category: 'Moderate', count: 15, color: '#F59E0B' },
  { category: 'High', count: 8, color: '#F97316' },
  { category: 'Critical', count: 5, color: '#DC2626' },
];

export const StressChart: React.FC<{ data?: StressDataPoint[] }> = ({ data = defaultData }) => {
  const { t } = useLanguage();

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-xs font-bold mb-1">
            <Brain className="w-3.5 h-3.5" />
            <span>AI Acoustic Prosody Analytics</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {t('counsellor.stressVulnerabilityOverview')}
          </h3>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        AI-generated assessment based on voice, speech patterns, pauses, pitch variation and textual indicators.
      </p>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="category" stroke="#94A3B8" fontSize={12} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              cursor={{ fill: 'rgba(241, 245, 249, 0.1)' }}
            />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
        <Info className="w-4 h-4 text-gov-red shrink-0" />
        <span className="font-semibold">
          AI assessment is supportive and does not replace professional judgement.
        </span>
      </div>
    </div>
  );
};
