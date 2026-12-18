import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShieldAlert, 
  Brain, 
  Mic, 
  FileText, 
  UserCheck, 
  Share2, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Send,
  Plus
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { CaseFile, SupportType } from '../../types/case';
import { RiskBadge } from '../../components/common/RiskBadge';
import { SVIGauge } from '../../components/common/SVIGauge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const OfficerCaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseFile, setCaseFile] = useState<CaseFile | undefined>(undefined);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedCounsellor, setSelectedCounsellor] = useState('usr-3');
  const [referralType, setReferralType] = useState<SupportType>('LEGAL_AID');
  const [referralNotes, setReferralNotes] = useState('');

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
            <Link to="/officer/cases" className="text-xs text-gov-red font-bold hover:underline mt-2 block">
              {t('backToCaseQueue')}
            </Link>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAssignCounsellorSubmit = () => {
    const name = selectedCounsellor === 'usr-3' ? 'Dr. Meera Nair' : 'Dr. Rajesh Patel';
    caseStore.assignCounsellor(caseFile.id, selectedCounsellor, name, user?.name || 'Inspector R. K. Verma');
    setShowAssignModal(false);
  };

  const handleAddReferralSubmit = () => {
    caseStore.addReferral({
      caseId: caseFile.id,
      type: referralType,
      department: referralType === 'LEGAL_AID' ? 'Legal Services Authority' : 'State Protection Cell',
      status: 'PENDING',
      priority: caseFile.riskCategory,
      notes: referralNotes || 'Officer endorsed triage referral.',
    }, user?.name || 'Inspector R. K. Verma');
    setShowReferralModal(false);
    setReferralNotes('');
  };

  const handleEscalateCase = () => {
    caseStore.updateCaseStatus(
      caseFile.id, 
      'SUPPORT_IN_PROGRESS', 
      user?.name || 'Inspector R. K. Verma', 
      'OFFICER',
      'Escalated to High Command Protection Taskforce'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-6xl space-y-8">
          <Link to="/officer/cases" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="w-4 h-4" /> {t('backToCaseQueue')}
          </Link>

          {/* Header Action Banner */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('officialCaseTriageView')}</span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono flex items-center gap-3">
                  Case #{caseFile.id}
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <RiskBadge risk={caseFile.riskCategory} sviScore={caseFile.sviScore} size="lg" />
              </div>
            </div>

            {/* Officer Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAssignModal(true)}
                className="px-4 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>{t('assignCounsellorAction')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReferralType('LEGAL_AID');
                  setShowReferralModal(true);
                }}
                className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>{t('referLegalAidAction')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReferralType('PROTECTION_SUPPORT');
                  setShowReferralModal(true);
                }}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{t('requestProtectionReviewAction')}</span>
              </button>

              <button
                type="button"
                onClick={handleEscalateCase}
                className="px-4 py-2.5 bg-red-800 hover:bg-red-900 text-white text-xs font-extrabold rounded-xl shadow-md transition-colors flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 animate-pulse" />
                <span>{t('escalateCaseAction')}</span>
              </button>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Col 1 & 2: Main Assessment Data */}
            <div className="lg:col-span-2 space-y-6">

              {/* 1. Case Overview */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('caseOverviewTitle')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-semibold">
                  <div><span className="text-slate-400 block text-[10px]">{t('victimNameLabel')}</span><span>{caseFile.victimName}</span></div>
                  <div><span className="text-slate-400 block text-[10px]">{t('phoneLabel')}</span><span>{caseFile.victimPhone || '+91 98765 43210'}</span></div>
                  <div><span className="text-slate-400 block text-[10px]">{t('language')}</span><span>{caseFile.language}</span></div>
                  <div><span className="text-slate-400 block text-[10px]">{t('statusLabel')}</span><span className="text-gov-red font-bold">{caseFile.status}</span></div>
                  <div><span className="text-slate-400 block text-[10px]">{t('assignedOfficer')}</span><span>{caseFile.assignedOfficerName || 'Me'}</span></div>
                  <div><span className="text-slate-400 block text-[10px]">{t('assignedCounsellor')}</span><span>{caseFile.assignedCounsellorName || t('pending')}</span></div>
                </div>
              </div>

              {/* 2. AI-Assisted Assessment & SVI */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-gov-red" /> {t('aiSviTriageTitle')}
                </h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <SVIGauge score={caseFile.sviScore} riskCategory={caseFile.riskCategory} size={150} />
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <p className="font-semibold">{caseFile.sviDetails.aiExplanation}</p>
                    <p className="text-[11px] text-slate-400">{t('confidenceRating')}: {caseFile.sviDetails.confidenceScore}%</p>
                  </div>
                </div>
              </div>

              {/* 3. Text Analysis */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" /> {t('textAnalysisTitle')}
                </h3>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  "{caseFile.narrativeText || 'No narrative text provided.'}"
                </div>
              </div>

              {/* 4. Voice Analysis */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-emerald-600" /> {t('voiceAnalysisTitle')}
                </h3>
                {caseFile.speechMetrics ? (
                  <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">{t('speakingRate')}</span>
                      <span>{caseFile.speechMetrics.speakingRate} WPM</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">{t('pausePattern')}</span>
                      <span>{caseFile.speechMetrics.pausePattern}</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">{t('pitchVariation')}</span>
                      <span>{caseFile.speechMetrics.pitchVariation}</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">{t('voiceHesitation')}</span>
                      <span>{caseFile.speechMetrics.voiceStability}%</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">{t('noAudioRecordingAttached')}</p>
                )}
              </div>

            </div>

            {/* Col 3: Side Panels */}
            <div className="space-y-6">

              {/* 5. Safety Indicators */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('safetyIndicatorsTitle')}
                </h3>
                <div className="space-y-2 text-xs font-bold">
                  <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                    <span>{t('fear')}</span>
                    <span className="text-red-600">{caseFile.indicators.fear}</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                    <span>{t('threat')}</span>
                    <span className="text-red-600">{caseFile.indicators.threat}</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                    <span>{t('distress')}</span>
                    <span className="text-red-600">{caseFile.indicators.anxiety}</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                    <span>{t('safetyConcern')}</span>
                    <span className="text-red-600">{caseFile.indicators.safetyConcern}</span>
                  </div>
                </div>
              </div>

              {/* 6. Recommended Actions */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('recommendedActionsTitle')}
                </h3>
                <div className="space-y-2 text-xs font-semibold">
                  {caseFile.sviDetails.recommendedServices.map((rec, i) => (
                    <div key={i} className="p-3 bg-red-50 dark:bg-red-950/50 rounded-xl border border-red-200 dark:border-red-900">
                      <p className="font-bold text-red-900 dark:text-red-200">{rec.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{rec.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. Referral History */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>{t('referralHistoryTitle')}</span>
                  <span className="text-xs text-gov-red">({caseFile.referrals.length})</span>
                </h3>
                {caseFile.referrals.length === 0 ? (
                  <p className="text-xs text-slate-500">{t('noActiveReferralsYet')}</p>
                ) : (
                  <div className="space-y-2 text-xs font-semibold">
                    {caseFile.referrals.map((r) => (
                      <div key={r.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                          <span>{r.type}</span>
                          <span className="text-gov-red">{r.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{r.notes}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 9. Audit Information */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('auditTrailTitle')}
                </h3>
                <div className="space-y-2 text-[11px] font-mono text-slate-500">
                  <p>• Created: {new Date(caseFile.createdAt).toLocaleString()}</p>
                  <p>• Last Updated: {new Date(caseFile.updatedAt).toLocaleString()}</p>
                  <p>• {t('confidenceRating')}: {caseFile.sviDetails.confidenceScore}%</p>
                </div>
              </div>

            </div>

          </div>

          {/* Modal for Assigning Counsellor */}
          {showAssignModal && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('assignTraumaCounsellor')}</h3>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-2">{t('selectCertifiedCounsellor')}</label>
                  <select
                    value={selectedCounsellor}
                    onChange={(e) => setSelectedCounsellor(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                  >
                    <option value="usr-3">Dr. Meera Nair (Trauma & Crisis Specialist)</option>
                    <option value="usr-6">Dr. Rajesh Patel (Crisis & Tele-Counsellor)</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={handleAssignCounsellorSubmit}
                    className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    {t('confirmAssignment')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal for Adding Referral */}
          {showReferralModal && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('createDepartmentalReferral')}</h3>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-2">{t('referralType')}</label>
                  <select
                    value={referralType}
                    onChange={(e) => setReferralType(e.target.value as SupportType)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                  >
                    <option value="LEGAL_AID">⚖ Legal Aid & Protection Order</option>
                    <option value="PROTECTION_SUPPORT">🛡 State Protection Shelter Relocation</option>
                    <option value="POLICE_INTERVENTION">🚨 Police Patrol Intervention</option>
                    <option value="MEDICAL_SUPPORT">🏥 Emergency Medical Care</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">{t('referralNotesPlaceholder')}</label>
                  <textarea
                    rows={3}
                    value={referralNotes}
                    onChange={(e) => setReferralNotes(e.target.value)}
                    placeholder={t('referralNotesPlaceholder')}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowReferralModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={handleAddReferralSubmit}
                    className="px-4 py-2 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-xl shadow-md"
                  >
                    {t('dispatchReferral')}
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
};
