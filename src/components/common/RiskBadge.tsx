import React from 'react';
import { RiskCategory } from '../../types/ai';

interface RiskBadgeProps {
  risk: RiskCategory;
  sviScore?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ risk, sviScore, size = 'md' }) => {
  const styles = {
    LOW: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    MODERATE: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    HIGH: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
    CRITICAL: 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 animate-pulse',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs font-semibold',
    md: 'px-3 py-1 text-xs font-bold',
    lg: 'px-4 py-1.5 text-sm font-extrabold tracking-wide',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border shadow-sm ${styles[risk]} ${sizes[size]}`}>
      <span className={`w-2 h-2 rounded-full ${
        risk === 'LOW' ? 'bg-emerald-500' :
        risk === 'MODERATE' ? 'bg-amber-500' :
        risk === 'HIGH' ? 'bg-orange-500' : 'bg-red-600'
      }`} />
      {risk} {sviScore !== undefined ? `(SVI ${sviScore})` : ''}
    </span>
  );
};
