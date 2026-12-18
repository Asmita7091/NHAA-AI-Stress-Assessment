import React from 'react';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, Brain, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface OverviewCardsProps {
  assignedCount?: number;
  highPriorityCount?: number;
  stressAlertsCount?: number;
  resolvedCount?: number;
}

export const OverviewCards: React.FC<OverviewCardsProps> = ({
  assignedCount = 24,
  highPriorityCount = 5,
  stressAlertsCount = 8,
  resolvedCount = 36
}) => {
  const { t } = useLanguage();

  const cards = [
    {
      title: t('counsellor.assignedCases'),
      value: assignedCount,
      subtitle: 'Active cases',
      icon: Users,
      colorIcon: 'bg-gov-red text-white',
      colorBorder: 'border-red-200 dark:border-red-900',
    },
    {
      title: t('counsellor.highPriority'),
      value: highPriorityCount,
      subtitle: 'Require immediate attention',
      icon: AlertTriangle,
      colorIcon: 'bg-amber-500 text-white',
      colorBorder: 'border-amber-200 dark:border-amber-900',
    },
    {
      title: t('counsellor.stressAlerts'),
      value: stressAlertsCount,
      subtitle: 'AI-generated alerts',
      icon: Brain,
      colorIcon: 'bg-purple-600 text-white',
      colorBorder: 'border-purple-200 dark:border-purple-900',
    },
    {
      title: t('counsellor.resolvedCases'),
      value: resolvedCount,
      subtitle: 'Successfully supported',
      icon: CheckCircle2,
      colorIcon: 'bg-emerald-600 text-white',
      colorBorder: 'border-emerald-200 dark:border-emerald-900',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.08 }}
            className={`p-5 rounded-3xl bg-white dark:bg-slate-900 border ${card.colorBorder} shadow-sm hover:shadow-md transition-all flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.title}
              </span>
              <div className={`w-10 h-10 rounded-2xl ${card.colorIcon} flex items-center justify-center shadow-sm`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>

            <div>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {card.value}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {card.subtitle}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
