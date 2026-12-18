import React, { useState, useEffect } from 'react';
import { Users, Filter, Search, UserX, UserCheck, Shield, Check, X, Clock } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { caseStore } from '../../services/caseStore';
import { User, UserRole } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [officialRequests, setOfficialRequests] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const { user: currentUser } = useAuth();
  const { t } = useLanguage();

  const loadData = async () => {
    setUsers(caseStore.getUsers());
    try {
      const requests = await api.admin.getOfficialRequests();
      setOfficialRequests(requests);
    } catch (e) {
      console.error('Failed to load official requests:', e);
    }
  };

  useEffect(() => {
    loadData();
    return caseStore.subscribe(loadData);
  }, []);

  const handleApproveOfficial = async (userId: number | string) => {
    try {
      await api.admin.approveOfficial(userId);
      setActionMessage('Official account approved successfully!');
      setTimeout(() => setActionMessage(null), 3000);
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to approve official account.');
    }
  };

  const handleRejectOfficial = async (userId: number | string) => {
    try {
      await api.admin.rejectOfficial(userId);
      setActionMessage('Official account request rejected.');
      setTimeout(() => setActionMessage(null), 3000);
      loadData();
    } catch (e: any) {
      alert(e.message || 'Failed to reject official account.');
    }
  };

  const handleToggleUserStatus = (u: User) => {
    const nextStatus = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    caseStore.updateUserStatus(u.id, nextStatus, currentUser?.name || 'System Admin');
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-7xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('portalUserDirectoryTitle')}</h1>
              <p className="text-xs text-slate-500">{t('manageUserCredentialsSub')}</p>
            </div>
          </div>

          {actionMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold border border-emerald-200 dark:border-emerald-800">
              {actionMessage}
            </div>
          )}

          {/* OFFICIAL ACCOUNT VERIFICATION REQUESTS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gov-red" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Official Account Verification Requests
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Official accounts require administrator verification before granting access to Officer, Counsellor, or Admin portals.
            </p>

            {officialRequests.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-xs text-slate-500 text-center font-medium">
                No official registration requests found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950">
                      <th className="py-3 px-4">Name & Email</th>
                      <th className="py-3 px-4">Official ID</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Requested Role</th>
                      <th className="py-3 px-4">Verification Status</th>
                      <th className="py-3 px-4 text-right">Approval Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                    {officialRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                          {req.full_name}
                          <span className="text-[10px] text-slate-400 block font-normal">{req.email}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-gov-red">
                          {req.official_id || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          {req.department || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                            {req.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {req.is_approved ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 w-fit">
                              <Check className="w-3 h-3" /> Approved
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1 w-fit">
                              <Clock className="w-3 h-3" /> Pending Verification
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2">
                          {!req.is_approved ? (
                            <button
                              type="button"
                              onClick={() => handleApproveOfficial(req.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold shadow-sm transition-colors inline-flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Approve
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => handleRejectOfficial(req.id)}
                            className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder={t('searchUserNamePlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-500">{t('roleFilterLabel')}</span>
              {['ALL', 'PUBLIC', 'OFFICER', 'COUNSELLOR', 'ADMIN'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    roleFilter === r
                      ? 'bg-gov-red text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* User Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950">
                    <th className="py-3 px-4">{t('nameCol')}</th>
                    <th className="py-3 px-4">{t('roleCol')}</th>
                    <th className="py-3 px-4">{t('departmentOfficialIdCol')}</th>
                    <th className="py-3 px-4">{t('statusCol')}</th>
                    <th className="py-3 px-4">{t('lastActiveCol')}</th>
                    <th className="py-3 px-4 text-right">{t('actionCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                        {u.name}
                        <span className="text-[10px] text-slate-400 block font-normal">{u.email}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300' :
                          u.role === 'OFFICER' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                          u.role === 'COUNSELLOR' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {u.department || u.officialId || t('publicComplainantAccount')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">{u.lastActive || '1 hour ago'}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            u.status === 'ACTIVE'
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          }`}
                        >
                          {u.status === 'ACTIVE' ? t('deactivate') : t('activate')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
