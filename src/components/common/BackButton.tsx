import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface BackButtonProps {
  to?: string;
  label?: string;
  labelKey?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ to, label, labelKey, className = '' }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleBack = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  const displayLabel = labelKey ? t(labelKey) : (label === 'Back to Dashboard' ? t('backToDashboard') : (label || t('back')));

  return (
    <button
      onClick={handleBack}
      type="button"
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-sm ${className}`}
      title={displayLabel}
    >
      <ArrowLeft className="w-4 h-4 text-gov-red" />
      <span>{displayLabel}</span>
    </button>
  );
};
