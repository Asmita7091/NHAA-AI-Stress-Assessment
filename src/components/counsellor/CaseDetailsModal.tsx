import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Brain, Shield, Clock, FileText, Calendar, AlertTriangle, PhoneCall } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { InteractionTimeline } from './InteractionTimeline';
import { CounsellorNotes } from './CounsellorNotes';

interface CaseDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseId?: string;
  onEscalate?: () => void;
}

export const CaseDetailsModal: React.FC<CaseDetailsModalProps> = ({
  isOpen,
  onClose,
  caseId = 'NHAA-2026-1024',
  onEscalate
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TIMELINE' | 'NOTES'>('OVERVIEW');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100 relative">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono font-black text-lg text-slate-900 dark:text-white">{caseId}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-gov-red dark:bg-red-950 dark:text-red-300 text-xs font-bold">
                High Distress Alert
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold">Anonymized Complainant File • Hindi (Hindi-IN)</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 gap-4 bg-slate-50/50 dark:bg-slate-900/30">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`py-3 text-xs font-extrabold border-b-2 transition-colors ${
              activeTab === 'OVERVIEW' ? 'border-gov-red text-gov-red' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Case & AI Assessment
          </button>
          <button
            onClick={() => setActiveTab('TIMELINE')}
            className={`py-3 text-xs font-extrabold border-b-2 transition-colors ${
              activeTab === 'TIMELINE' ? 'border-gov-red text-gov-red' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Interaction History
          </button>
          <button
            onClick={() => setActiveTab('NOTES')}
            className={`py-3 text-xs font-extrabold border-b-2 transition-colors ${
              activeTab === 'NOTES' ? 'border-gov-red text-gov-red' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Counsellor Notes
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Case Overview Summary */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Anonymous ID</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">VIC-1024</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Date</span>
                  <span className="font-bold text-slate-900 dark:text-white">12 Sep 2026</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Language</span>
                  <span className="font-bold text-slate-900 dark:text-white">Hindi</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Counsellor</span>
                  <span className="font-bold text-gov-red">Dr. Meera Nair</span>
                </div>
              </div>

              {/* AI Assessment Gauge & SVI Details */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="text-center space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gov-red">
                    AI Stress Vulnerability Index (SVI)
                  </span>
                  <div className="text-4xl font-black text-slate-900 dark:text-white font-mono">
                    82 <span className="text-lg text-slate-400 font-normal">/ 100</span>
                  </div>
                  <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-xs font-bold">
                    High Vulnerability Category
                  </span>
                </div>

                {/* Simple Visual Indicators */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                    Detected Distress Indicators
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <span className="text-slate-600 dark:text-slate-300">Voice Stress Indicators</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[11px] font-bold">High</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <span className="text-slate-600 dark:text-slate-300">Speech / Pause Pattern</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 text-[11px] font-bold">Moderate</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <span className="text-slate-600 dark:text-slate-300">Emotional Indicators</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[11px] font-bold">High</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <span className="text-slate-600 dark:text-slate-300">Textual Distress Indicators</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[11px] font-bold">High</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'TIMELINE' && <InteractionTimeline />}

          {activeTab === 'NOTES' && <CounsellorNotes caseId={caseId} />}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
          {onEscalate && (
            <button
              onClick={onEscalate}
              type="button"
              className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Escalate Emergency</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
