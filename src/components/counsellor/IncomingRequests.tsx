import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Mic, 
  PhoneCall, 
  UserCheck, 
  AlertCircle, 
  ArrowRight
} from 'lucide-react';
import { counsellingStore, CounsellingRequest } from '../../services/counsellingStore';
import { useLanguage } from '../../context/LanguageContext';

interface IncomingRequestsProps {
  onAcceptRequest?: (requestId: string) => void;
}

export const IncomingRequests: React.FC<IncomingRequestsProps> = ({ onAcceptRequest }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [requests, setRequests] = useState<CounsellingRequest[]>(counsellingStore.getRequests());

  const handleAccept = (reqId: string) => {
    counsellingStore.acceptRequest(reqId, 'Dr. Meera Nair');
    setRequests(counsellingStore.getRequests());
    if (onAcceptRequest) {
      onAcceptRequest(reqId);
    } else {
      navigate(`/counsellor/cases/${reqId}`);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">🔴 HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">🟡 MEDIUM</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">🟢 LOW</span>;
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'voice':
        return <span className="flex items-center gap-1 text-gov-red font-bold"><Mic className="w-3.5 h-3.5" /> Voice</span>;
      case 'callback':
        return <span className="flex items-center gap-1 text-amber-600 font-bold"><PhoneCall className="w-3.5 h-3.5" /> Callback</span>;
      default:
        return <span className="flex items-center gap-1 text-blue-600 font-bold"><MessageSquare className="w-3.5 h-3.5" /> Chat</span>;
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <span>📥 Incoming Counselling Requests</span>
            <span className="px-2 py-0.5 rounded-full bg-gov-red text-white text-[10px] font-extrabold">
              {requests.filter((r) => r.status === 'WAITING').length} Pending
            </span>
          </h3>
          <p className="text-xs text-slate-500">
            Real-time queue of public victim counselling requests awaiting counsellor assignment.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
              <th className="py-3 px-4">Request ID</th>
              <th className="py-3 px-4">Victim ID</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">Support Type</th>
              <th className="py-3 px-4">Comm. Mode</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">{r.id}</td>
                <td className="py-3 px-4 font-mono text-slate-500">{r.userId}</td>
                <td className="py-3 px-4">{r.language}</td>
                <td className="py-3 px-4">{r.reason}</td>
                <td className="py-3 px-4">{getModeIcon(r.communicationMode)}</td>
                <td className="py-3 px-4">{getPriorityBadge(r.priority)}</td>
                <td className="py-3 px-4">
                  {r.status === 'IN_SESSION' ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                      In Session
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]">
                      Waiting
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  {r.status === 'WAITING' ? (
                    <button
                      onClick={() => handleAccept(r.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all hover:scale-105"
                    >
                      Accept
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(`/counsellor/cases/${r.id}`)}
                      className="px-3 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                    >
                      View Session
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
