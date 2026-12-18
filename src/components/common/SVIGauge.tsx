import React from 'react';
import { RiskCategory } from '../../types/ai';

interface SVIGaugeProps {
  score: number;
  riskCategory: RiskCategory;
  size?: number;
}

export const SVIGauge: React.FC<SVIGaugeProps> = ({ score, riskCategory, size = 180 }) => {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = () => {
    switch (riskCategory) {
      case 'LOW':
        return '#22C55E';
      case 'MODERATE':
        return '#EAB308';
      case 'HIGH':
        return '#F97316';
      case 'CRITICAL':
        return '#EF4444';
      default:
        return '#DC2626';
    }
  };

  return (
    <div className="relative inline-flex flex-col items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
          fill="transparent"
        />
        {/* Animated SVI score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          SVI Index
        </span>
        <span className="text-3xl font-extrabold text-slate-900 dark:text-white my-0.5">
          {score}
          <span className="text-sm font-semibold text-slate-400">/100</span>
        </span>
        <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
          riskCategory === 'CRITICAL' ? 'text-red-700 bg-red-100 dark:bg-red-950 dark:text-red-300' :
          riskCategory === 'HIGH' ? 'text-orange-700 bg-orange-100 dark:bg-orange-950 dark:text-orange-300' :
          riskCategory === 'MODERATE' ? 'text-amber-700 bg-amber-100 dark:bg-amber-950 dark:text-amber-300' :
          'text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300'
        }`}>
          {riskCategory}
        </span>
      </div>
    </div>
  );
};
