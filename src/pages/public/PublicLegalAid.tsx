import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Scale, 
  FileText, 
  ShieldCheck, 
  UserCheck, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  PhoneCall, 
  ArrowRight, 
  Download, 
  Info, 
  BookOpen, 
  X, 
  Send, 
  Sparkles,
  ChevronRight,
  AlertTriangle,
  FileCheck,
  CheckSquare,
  Square
} from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { legalAidStore, LegalRequest, DocumentCheckitem } from '../../services/legalAidStore';
import { useLanguage } from '../../context/LanguageContext';

export const PublicLegalAid: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Store state
  const [requests, setRequests] = useState<LegalRequest[]>(legalAidStore.getRequests());
  const [docs, setDocs] = useState<DocumentCheckitem[]>(legalAidStore.getDocs());

  // Modal states
  const [activeTopicModal, setActiveTopicModal] = useState<string | null>(null);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isProtectionModalOpen, setIsProtectionModalOpen] = useState(false);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);

  // Form states for {t('legal.complaintAssistance')}
  const [complaintStep, setComplaintStep] = useState(1);
  const [complaintData, setComplaintData] = useState({
    complainantName: '',
    incidentDate: '',
    incidentLocation: '',
    incidentDescription: '',
    witnesses: '',
  });

  // Form states for Consultation Request
  const [consultLanguage, setConsultLanguage] = useState('Hindi');
  const [consultMode, setConsultMode] = useState<'Chat' | 'Voice' | 'Video'>('Voice');
  const [consultTime, setConsultTime] = useState('Morning (9 AM - 12 PM)');
  const [consultNotes, setConsultNotes] = useState('');

  // Success Notification banner
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const triggerSuccess = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(null), 5000);
  };

  const handleToggleDoc = (docId: string) => {
    const updated = legalAidStore.toggleDocStatus(docId);
    setDocs(updated);
  };

  const handleConsultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq = legalAidStore.createRequest({
      serviceRequested: 'Legal Consultation with Panel Expert',
      preferredLanguage: consultLanguage,
      communicationMode: consultMode,
      details: `Preferred time slot: ${consultTime}. Notes: ${consultNotes || 'General legal advice requested.'}`,
    });
    setRequests(legalAidStore.getRequests());
    setIsConsultModalOpen(false);
    triggerSuccess(`Request ${newReq.id} submitted successfully! Our DLSA panel cell will assign assistance within 24 hours.`);
  };

  const handleProtectionSubmit = () => {
    const newReq = legalAidStore.createRequest({
      serviceRequested: 'Protection Order Assistance',
      preferredLanguage: 'English',
      communicationMode: 'Voice',
      details: 'Requesting interim protection order drafting and judicial magistrate application assistance.',
    });
    setRequests(legalAidStore.getRequests());
    setIsProtectionModalOpen(false);
    triggerSuccess(`Protection order request ${newReq.id} created! Legal Cell support person assigned.`);
  };

  const handleComplaintSubmit = () => {
    const newReq = legalAidStore.createRequest({
      serviceRequested: 'Formal Complaint Drafting',
      preferredLanguage: 'Hindi',
      communicationMode: 'Chat',
      details: `Incident Date: ${complaintData.incidentDate}. Location: ${complaintData.incidentLocation}. Summary: ${complaintData.incidentDescription.slice(0, 100)}...`,
    });
    setRequests(legalAidStore.getRequests());
    setIsComplaintModalOpen(false);
    triggerSuccess(`Draft complaint saved and submitted under Request ID: ${newReq.id}!`);
  };

  const handleDownloadComplaint = () => {
    const text = `--- NHAA 14566 COMPLAINT SUMMARY ---
Complainant: ${complaintData.complainantName || 'Complainant'}
Date of Incident: ${complaintData.incidentDate || 'N/A'}
Location: ${complaintData.incidentLocation || 'N/A'}
Description: ${complaintData.incidentDescription || 'N/A'}
Witnesses: ${complaintData.witnesses || 'None listed'}
Generated via NHAA 14566 Legal Cell Portal on ${new Date().toLocaleDateString()}`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NHAA_Complaint_Summary_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: LegalRequest['status']) => {
    switch (status) {
      case 'Submitted':
        return <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-extrabold text-[10px]">Submitted</span>;
      case 'Under Review':
        return <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]">Under Review</span>;
      case 'Assistance Assigned':
        return <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-extrabold text-[10px]">Assistance Assigned</span>;
      case 'In Progress':
        return <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-extrabold text-[10px]">In Progress</span>;
      case 'Completed':
        return <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">Completed</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-10">
          {/* Header */}
          <div>
            <span className="text-xs font-bold text-gov-red uppercase tracking-wider">NHAA Legal Cell Support</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              {t('legal.pageTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              {t('legal.pageSubtitle')}
            </p>
          </div>

          {/* Success Banner */}
          {successBanner && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fadeIn shadow-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successBanner}</span>
            </div>
          )}

          {/* SECTION 1: 4 MAIN SERVICE CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: {t('legal.understandRights')} */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-gov-red/40 transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950 text-gov-red flex items-center justify-center text-xl font-bold">
                  ⚖️
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-gov-red transition-colors">
                  {t('legal.understandRights')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Learn about your fundamental legal rights, Zero FIR procedures, and free legal assistance schemes in simple terms.
                </p>
              </div>
              <button
                onClick={() => setActiveTopicModal('rights')}
                className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-gov-red hover:underline"
              >
                <span>Read More</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: {t('legal.complaintAssistance')} */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-blue-500/40 transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center text-xl font-bold">
                  📄
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  {t('legal.complaintAssistance')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Step-by-step guidance to draft a formal complaint, assemble evidence, and download a ready summary.
                </p>
              </div>
              <button
                onClick={() => setIsComplaintModalOpen(true)}
                className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-blue-600 hover:underline"
              >
                <span>Help Me File a Complaint</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 3: {t('legal.protectionOrder')} */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-emerald-500/40 transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center text-xl font-bold">
                  🛡️
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                  {t('legal.protectionOrder')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Understand interim protection orders, eligibility requirements, and request assistance from legal personnel.
                </p>
              </div>
              <button
                onClick={() => setIsProtectionModalOpen(true)}
                className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-emerald-600 hover:underline"
              >
                <span>Request Assistance</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 4: {t('legal.talkExpert')} */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:border-amber-500/40 transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center text-xl font-bold">
                  👩‍⚖️
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-amber-600 transition-colors">
                  {t('legal.talkExpert')}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Schedule a confidential legal consultation via Chat, Voice, or Video with qualified panel support.
                </p>
              </div>
              <button
                onClick={() => setIsConsultModalOpen(true)}
                className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-amber-600 hover:underline"
              >
                <span>Request Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SECTION 2: YOUR LEGAL SUPPORT JOURNEY */}
          <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <span className="text-xs sm:text-sm font-extrabold text-gov-red uppercase tracking-wider">
                Step-by-Step Flow
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                {t('legal.journeyTitle')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
              {/* Step 1 */}
              <div className="p-5 bg-rose-50/90 dark:bg-rose-950/40 rounded-2xl border border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500 transition-all space-y-3 text-center shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-gov-red text-white text-sm font-black mx-auto flex items-center justify-center shadow-sm">
                  1
                </div>
                <h4 className="text-sm sm:text-base font-black text-rose-950 dark:text-rose-100">Tell us what you need</h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">Select complaint assistance or legal guidance.</p>
              </div>

              {/* Step 2 */}
              <div className="p-5 bg-sky-50/90 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500 transition-all space-y-3 text-center shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white text-sm font-black mx-auto flex items-center justify-center shadow-sm">
                  2
                </div>
                <h4 className="text-sm sm:text-base font-black text-sky-950 dark:text-sky-100">Get guidance</h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">Review rights, laws & protection options.</p>
              </div>

              {/* Step 3 */}
              <div className="p-5 bg-amber-50/90 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500 transition-all space-y-3 text-center shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white text-sm font-black mx-auto flex items-center justify-center shadow-sm">
                  3
                </div>
                <h4 className="text-sm sm:text-base font-black text-amber-950 dark:text-amber-100">Prepare documents</h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">Use checklist to mark documents ready.</p>
              </div>

              {/* Step 4 */}
              <div className="p-5 bg-emerald-50/90 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-900/80 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all space-y-3 text-center shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white text-sm font-black mx-auto flex items-center justify-center shadow-sm">
                  4
                </div>
                <h4 className="text-sm sm:text-base font-black text-emerald-950 dark:text-emerald-100">Connect with support</h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">Schedule chat or voice consultation.</p>
              </div>

              {/* Step 5 */}
              <div className="p-5 bg-purple-50/90 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-900/80 hover:border-purple-400 dark:hover:border-purple-500 transition-all space-y-3 text-center shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white text-sm font-black mx-auto flex items-center justify-center shadow-sm">
                  5
                </div>
                <h4 className="text-sm sm:text-base font-black text-purple-950 dark:text-purple-100">Track your request</h4>
                <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">Monitor status in {t('legal.myRequests')}.</p>
              </div>
            </div>
          </div>

          {/* SECTION 3: MY LEGAL REQUESTS */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📂</span> {t('legal.myRequests')}
                </h3>
                <p className="text-xs text-slate-500">
                  Track progress of submitted legal consultation & complaint assistance requests.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                {requests.length} Requests
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
                    <th className="py-3 px-4">Request ID</th>
                    <th className="py-3 px-4">Service Requested</th>
                    <th className="py-3 px-4">Date Submitted</th>
                    <th className="py-3 px-4">Current Status</th>
                    <th className="py-3 px-4">Assigned Support Person</th>
                    <th className="py-3 px-4">Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {requests.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                      <td className="py-3 px-4 font-mono font-bold text-gov-red">{r.id}</td>
                      <td className="py-3 px-4 text-slate-900 dark:text-white">{r.serviceRequested}</td>
                      <td className="py-3 px-4 text-slate-500">{r.dateSubmitted}</td>
                      <td className="py-3 px-4">{getStatusBadge(r.status)}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {r.assignedSupportPerson || <span className="text-slate-400 italic">Pending Assignment</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{r.nextStep}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 4: DOCUMENTS YOU MAY NEED */}
          <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-gov-red dark:text-red-400 flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl leading-none">📁</span> {t('legal.docsTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 mt-1 font-semibold">
                Interactive document readiness checklist for legal complaints & protection order filings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {docs.map((doc, idx) => {
                let cardStyle = "bg-sky-50/90 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900/80 hover:border-sky-400 dark:hover:border-sky-500";
                let titleColor = "text-sky-950 dark:text-sky-100";
                let badgeStyle = "bg-sky-100 text-sky-800 dark:bg-sky-900/80 dark:text-sky-200";

                if (idx % 6 === 1) {
                  cardStyle = "bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/80 hover:border-indigo-400 dark:hover:border-indigo-500";
                  titleColor = "text-indigo-950 dark:text-indigo-100";
                  badgeStyle = "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200";
                } else if (idx % 6 === 2) {
                  cardStyle = "bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/80 hover:border-rose-400 dark:hover:border-rose-500";
                  titleColor = "text-rose-950 dark:text-rose-100";
                  badgeStyle = "bg-rose-100 text-gov-red dark:bg-rose-900/80 dark:text-rose-200";
                } else if (idx % 6 === 3) {
                  cardStyle = "bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/80 hover:border-amber-400 dark:hover:border-amber-500";
                  titleColor = "text-amber-950 dark:text-amber-100";
                  badgeStyle = "bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200";
                } else if (idx % 6 === 4) {
                  cardStyle = "bg-teal-50/90 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/80 hover:border-teal-400 dark:hover:border-teal-500";
                  titleColor = "text-teal-950 dark:text-teal-100";
                  badgeStyle = "bg-teal-100 text-teal-800 dark:bg-teal-900/80 dark:text-teal-200";
                } else if (idx % 6 === 5) {
                  cardStyle = "bg-purple-50/90 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/80 hover:border-purple-400 dark:hover:border-purple-500";
                  titleColor = "text-purple-950 dark:text-purple-100";
                  badgeStyle = "bg-purple-100 text-purple-800 dark:bg-purple-900/80 dark:text-purple-200";
                }

                if (doc.status === 'Ready') {
                  cardStyle = "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 ring-2 ring-emerald-500/20 shadow-md";
                  titleColor = "text-emerald-950 dark:text-emerald-100";
                  badgeStyle = "bg-emerald-600 text-white font-black shadow-sm";
                }

                return (
                  <div
                    key={doc.id}
                    onClick={() => handleToggleDoc(doc.id)}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-3 shadow-sm hover:shadow-md ${cardStyle}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-sm sm:text-base font-black ${titleColor}`}>{doc.name}</h4>
                      {doc.status === 'Ready' ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center gap-1 shadow-sm shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                        </span>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full font-bold text-xs shrink-0 ${badgeStyle}`}>
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{doc.description}</p>
                    <div className="pt-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/50 dark:border-slate-700/50">
                      <span>Category: <strong className="text-slate-800 dark:text-slate-200">{doc.category}</strong></span>
                      <span className="text-gov-red hover:underline font-extrabold">Click to toggle</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>



          {/* SECTION 6: EMERGENCY SUPPORT */}
          <div className="p-6 bg-red-50 dark:bg-red-950/70 rounded-3xl border border-red-200 dark:border-red-900 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gov-red text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-red-900 dark:text-red-200">
                  Need Immediate Help?
                </h4>
                <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">
                  If you are in immediate danger, call the 24×7 toll-free helpline or report immediate distress.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href="tel:14566"
                className="px-5 py-3 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call 14566</span>
              </a>

              <button
                onClick={() => navigate('/emergency')}
                className="px-5 py-3 bg-slate-900 dark:bg-slate-800 hover:bg-black text-white text-xs font-extrabold rounded-xl shadow transition-colors"
              >
                <span>Report Immediate Danger</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL 1: UNDERSTAND YOUR RIGHTS TOPICS */}
      {activeTopicModal === 'rights' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>⚖️</span> Understand Your Legal Rights
              </h2>
              <button
                onClick={() => setActiveTopicModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">1. Right to Free Legal Aid (NALSA / DLSA)</h4>
                <p>Every woman, child, and victim of crime in India has an absolute statutory right to free legal representation under Section 12 of the Legal Services Authorities Act, 1987.</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">2. Zero FIR Registration Rights</h4>
                <p>A Zero FIR can be lodged at ANY police station regardless of jurisdiction. Police cannot refuse to register your complaint on territorial grounds.</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">3. Protection Orders & Restraining Relief</h4>
                <p>Under Section 18 of the Protection of Women from Domestic Violence Act (PWDVA), a Magistrate can issue ex-parte interim protection orders preventing perpetrators from approaching your workplace or residence.</p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">4. Victim Compensation Scheme</h4>
                <p>Victims of violence are eligible for financial assistance under the Victim Compensation Scheme for rehabilitation, medical expenses, and loss of income.</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTopicModal(null)}
              className="w-full py-3 bg-gov-red text-white font-extrabold text-xs rounded-xl shadow"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: COMPLAINT ASSISTANCE STEP-BY-STEP */}
      {isComplaintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  📄 Help Me File a Complaint
                </h2>
                <p className="text-xs text-slate-500">Step-by-step assistance to structure and draft your complaint.</p>
              </div>
              <button
                onClick={() => setIsComplaintModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Complainant Full Name (Optional / Anonymous available)</label>
                <input
                  type="text"
                  value={complaintData.complainantName}
                  onChange={(e) => setComplaintData({ ...complaintData, complainantName: e.target.value })}
                  placeholder="e.g., Complainant"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Incident Date</label>
                  <input
                    type="date"
                    value={complaintData.incidentDate}
                    onChange={(e) => setComplaintData({ ...complaintData, incidentDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Incident Location / City</label>
                  <input
                    type="text"
                    value={complaintData.incidentLocation}
                    onChange={(e) => setComplaintData({ ...complaintData, incidentLocation: e.target.value })}
                    placeholder="Location / District"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Detailed Incident Description</label>
                <textarea
                  rows={4}
                  value={complaintData.incidentDescription}
                  onChange={(e) => setComplaintData({ ...complaintData, incidentDescription: e.target.value })}
                  placeholder="Provide a clear description of what happened..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Witnesses / Additional Information</label>
                <input
                  type="text"
                  value={complaintData.witnesses}
                  onChange={(e) => setComplaintData({ ...complaintData, witnesses: e.target.value })}
                  placeholder="Names or contact details of witnesses if available"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleDownloadComplaint}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download Summary</span>
              </button>

              <button
                type="button"
                onClick={handleComplaintSubmit}
                className="px-6 py-2.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow"
              >
                Save & Submit to Legal Cell
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: PROTECTION ORDER SUPPORT */}
      {isProtectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  🛡️ Protection Order Assistance
                </h2>
                <p className="text-xs text-slate-500">Legal assistance for securing restraining and interim safety orders.</p>
              </div>
              <button
                onClick={() => setIsProtectionModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs space-y-2 text-emerald-900 dark:text-emerald-200">
              <h4 className="font-extrabold text-sm">What is a Protection Order?</h4>
              <p>
                A court-issued legal directive under Section 18 of PWDVA that legally prohibits the perpetrator from contacting, approaching, or committing violence against you.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-extrabold text-slate-900 dark:text-white">Eligibility & Documents Required:</h4>
              <ul className="list-disc list-inside text-slate-500 space-y-1">
                <li>Valid Identity Proof (Aadhaar, Voter ID, etc.)</li>
                <li>Detailed statement of safety threats or domestic violence</li>
                <li>Prior police report or emergency call records if available</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsProtectionModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-500"
              >
                Cancel
              </button>
              <button
                onClick={handleProtectionSubmit}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow"
              >
                Request Protection Order Assistance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: TALK TO A LEGAL EXPERT CONSULTATION */}
      {isConsultModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  👩‍⚖️ Request Legal Consultation
                </h2>
                <p className="text-xs text-slate-500">Connect with qualified panel legal support in your preferred language.</p>
              </div>
              <button
                onClick={() => setIsConsultModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConsultSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Preferred Language</label>
                <select
                  value={consultLanguage}
                  onChange={(e) => setConsultLanguage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Bengali">Bengali (বাংলা)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Preferred Communication Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Chat', 'Voice', 'Video'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setConsultMode(mode)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition-all ${
                        consultMode === mode
                          ? 'bg-gov-red text-white border-gov-red'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Available Time Window</label>
                <select
                  value={consultTime}
                  onChange={(e) => setConsultTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                  <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                  <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Notes / Brief Question (Optional)</label>
                <textarea
                  rows={3}
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  placeholder="Briefly state your query..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold rounded-xl shadow"
                >
                  Submit Request Consultation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
