import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Eye, Play, Calendar, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface CounsellorCaseRecord {
  id: string;
  assignedDate: string;
  language: string;
  emotionalState: string;
  sviScore: number;
  lastContact: string;
  nextFollowup: string;
  status: 'New' | 'In Progress' | 'Follow-up Required' | 'Resolved';
  priority: 'High' | 'Medium' | 'Low';
}

const defaultCases: CounsellorCaseRecord[] = [
  { id: 'NHAA-2026-1024', assignedDate: '12 Sep 2026', language: 'Hindi', emotionalState: 'Distress', sviScore: 82, lastContact: 'Today 10:30 AM', nextFollowup: 'Today 16:00 IST', status: 'Follow-up Required', priority: 'High' },
  { id: 'NHAA-2026-1031', assignedDate: '13 Sep 2026', language: 'Bengali', emotionalState: 'Fear', sviScore: 67, lastContact: 'Today 09:15 AM', nextFollowup: 'Tomorrow 11:00 AM', status: 'In Progress', priority: 'Medium' },
  { id: 'NHAA-2026-1045', assignedDate: '14 Sep 2026', language: 'English', emotionalState: 'Neutral', sviScore: 41, lastContact: 'Yesterday 04:20 PM', nextFollowup: '18 Sep 2026', status: 'New', priority: 'Low' },
  { id: 'NHAA-2026-1088', assignedDate: '10 Sep 2026', language: 'Marathi', emotionalState: 'Calm', sviScore: 25, lastContact: '11 Sep 2026', nextFollowup: 'Completed', status: 'Resolved', priority: 'Low' },
  { id: 'NHAA-2026-1102', assignedDate: '14 Sep 2026', language: 'Tamil', emotionalState: 'Anxiety', sviScore: 74, lastContact: 'Today 08:00 AM', nextFollowup: 'Today 17:30 IST', status: 'Follow-up Required', priority: 'High' },
];

interface CaseManagementTableProps {
  cases?: CounsellorCaseRecord[];
  onViewCase: (caseId: string) => void;
  onStartSession: (caseId: string) => void;
  onScheduleFollowup: (caseId: string) => void;
}

export const CaseManagementTable: React.FC<CaseManagementTableProps> = ({
  cases = defaultCases,
  onViewCase,
  onStartSession,
  onScheduleFollowup
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  const filterOptions = ['All', 'High Priority', 'Medium Priority', 'Low Priority', 'New', 'Follow-up Required', 'Resolved'];

  const filteredCases = cases.filter(item => {
    const matchesSearch = 
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.emotionalState.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'High Priority') return item.priority === 'High';
    if (selectedFilter === 'Medium Priority') return item.priority === 'Medium';
    if (selectedFilter === 'Low Priority') return item.priority === 'Low';
    if (selectedFilter === 'New') return item.status === 'New';
    if (selectedFilter === 'Follow-up Required') return item.status === 'Follow-up Required';
    if (selectedFilter === 'Resolved') return item.status === 'Resolved';
    return true;
  });

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('myAssignedCases')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Search, triage, and manage victim support sessions and scheduled follow-ups.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search case ID, language..."
              className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gov-red"
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <Filter className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
        {filterOptions.map(opt => (
          <button
            key={opt}
            onClick={() => setSelectedFilter(opt)}
            type="button"
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              selectedFilter === opt
                ? 'bg-gov-red text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase">
              <th className="py-3 px-4">Case ID</th>
              <th className="py-3 px-4">Assigned Date</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">Emotional State</th>
              <th className="py-3 px-4">SVI Score</th>
              <th className="py-3 px-4">Last Contact</th>
              <th className="py-3 px-4">Next Follow-up</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
            {filteredCases.length > 0 ? (
              filteredCases.map((item, idx) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                  className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">{item.id}</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{item.assignedDate}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">{item.language}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-bold">
                      {item.emotionalState}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-gov-red">{item.sviScore}/100</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{item.lastContact}</td>
                  <td className="py-3.5 px-4 text-emerald-600 font-bold">{item.nextFollowup}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                      item.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                      item.status === 'Follow-up Required' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                      item.status === 'New' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                      'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onViewCase(item.id)}
                        type="button"
                        className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-lg transition-colors flex items-center gap-1"
                        title="View Case Details"
                      >
                        <Eye className="w-3.5 h-3.5 text-gov-red" />
                        <span>View</span>
                      </button>

                      <button
                        onClick={() => onStartSession(item.id)}
                        type="button"
                        className="px-2.5 py-1.5 bg-gov-red hover:bg-gov-red-hover text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                        title="Start Tele-session"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start</span>
                      </button>

                      <button
                        onClick={() => onScheduleFollowup(item.id)}
                        type="button"
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-lg transition-colors"
                        title="Schedule Follow-up"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                  No cases found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
