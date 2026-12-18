import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Brain, Calendar, Plus, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const CounsellorCaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseFile, setCaseFile] = useState<CaseFile | undefined>(undefined);
  const [summary, setSummary] = useState('');
  const [mentalState, setMentalState] = useState('Hypervigilant, crying, rapid breathing');
  const [actionPoints, setActionPoints] = useState('Grounding techniques provided');

  const { user } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => {
      if (id) setCaseFile(caseStore.getCaseById(id));
    };
    update();
    return caseStore.subscribe(update);
  }, [id]);

  if (!caseFile) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="flex-1 flex flex-col md:flex-row container mx-auto">
          <Sidebar />
          <main className="flex-1 min-w-0 p-8 text-center">
            <h2 className="text-xl font-bold">{t('caseFileNotFound')}</h2>
            <Link to="/counsellor/cases" className="text-xs text-gov-red font-bold hover:underline mt-2 block">
              {t('backToAssignedCare')}
            </Link>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddSessionNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;

    caseStore.addSessionNote({
      caseId: caseFile.id,
      counsellorId: user?.id || 'usr-3',
      counsellorName: user?.name || 'Dr. Meera Nair',
      date: new Date().toISOString(),
      summary,
      mentalStateObserved: mentalState,
      actionPoints: actionPoints.split(',').map(s => s.trim()),
      nextSessionDate: '2026-09-14T10:00:00Z',
    }, user?.name || 'Dr. Meera Nair');

    setSummary('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-5xl space-y-6">
          <Link to="/counsellor/cases" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-4 h-4" /> {t('backToAssignedCare')}
          </Link>

          {/* Header Card */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('counsellorTraumaRecordTitle')}</span>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white font-mono">Case #{caseFile.id}</h1>
              </div>
              <RiskBadge risk={caseFile.riskCategory} sviScore={caseFile.sviScore} size="md" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
              <div><span className="text-slate-400 block text-[10px]">{t('victimNameLabel')}</span><span>{caseFile.victimName}</span></div>
              <div><span className="text-slate-400 block text-[10px]">{t('language')}</span><span>{caseFile.language}</span></div>
              <div><span className="text-slate-400 block text-[10px]">{t('assignedOfficer')}</span><span>{caseFile.assignedOfficerName || 'Triage Officer'}</span></div>
              <div><span className="text-slate-400 block text-[10px]">{t('statusLabel')}</span><span className="text-gov-red font-bold">{caseFile.status}</span></div>
            </div>
          </div>

          {/* Session Notes Recorder Form */}
          <form onSubmit={handleAddSessionNote} className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Brain className="w-4 h-4 text-gov-red" /> {t('logNewSessionNote')}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">{t('observedMentalStateLabel')}</label>
                <input
                  type="text"
                  value={mentalState}
                  onChange={(e) => setMentalState(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">{t('sessionSummaryObservations')}</label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={t('enterSessionSummaryPlaceholder')}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">{t('actionPointsFollowups')}</label>
                <input
                  type="text"
                  value={actionPoints}
                  onChange={(e) => setActionPoints(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> {t('saveSessionRecord')}
            </button>
          </form>

          {/* Session Note Logs History */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{t('historicalSessionLogsTitle')}</h3>
            {caseFile.sessionNotes.length === 0 ? (
              <p className="text-xs text-slate-500">{t('noSessionNotesRecordedYet')}</p>
            ) : (
              <div className="space-y-4">
                {caseFile.sessionNotes.map((sn) => (
                  <div key={sn.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-2">
                      <span>Logged by {sn.counsellorName}</span>
                      <span className="text-slate-400 font-mono">{new Date(sn.date).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300"><strong>{t('sessionSummaryObservations')}:</strong> {sn.summary}</p>
                    <p className="text-slate-500"><strong>{t('observedMentalStateLabel')}:</strong> {sn.mentalStateObserved}</p>
                    {sn.nextSessionDate && (
                      <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 text-[10px] font-bold">
                        Next Session: {new Date(sn.nextSessionDate).toLocaleString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
