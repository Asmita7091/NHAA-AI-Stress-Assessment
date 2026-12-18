import React, { useState } from 'react';
import { User as UserIcon, Shield, Lock, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Sidebar } from '../../components/common/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export const PublicProfile: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.name || '');
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [occupation, setOccupation] = useState(user?.occupation || 'Private Service');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.users.updateMe({
        full_name: fullName,
        address,
        contact_number: phone,
        occupation,
      });
      await refreshUser();
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Failed to update profile' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row container mx-auto">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-4xl space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('victimProfile')} & {t('privacyConsentTitle')}</h1>
            <p className="text-xs text-slate-500">{t('manageAccountPreferences')}</p>
          </div>

          {msg && (
            <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
              msg.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200' : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200'
            }`}>
              {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{msg.text}</span>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gov-red/10 text-gov-red font-black text-xl flex items-center justify-center">
                  {user?.name?.[0] || 'U'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name}</h3>
                  <p className="text-xs text-slate-500">{user?.email} • {user?.phone || 'No Phone'}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 text-[10px] font-bold">
                    Verified Public User
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                {isEditing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Contact Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Occupation</label>
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 bg-gov-red text-white text-xs font-extrabold rounded-xl shadow-md hover:bg-gov-red-hover"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </form>
            ) : (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-semibold">Date of Birth</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{user?.dob || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Calculated Age</span>
                  <span className="font-bold text-gov-red">{user?.age ? `${user.age} Years` : 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Gender</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{user?.gender || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Occupation</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{user?.occupation || 'N/A'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block font-semibold">Address</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{user?.address || 'N/A'}</span>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs font-semibold">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-gov-red" /> {t('privacyConsentTitle')}
            </h4>
            <div className="space-y-3 text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span>{t('aiSpeechConsent')}</span>
                <span className="text-emerald-600 font-bold">{t('active')}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <span>{t('anonymizedTriageConsent')}</span>
                <span className="text-emerald-600 font-bold">{t('active')}</span>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
