import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Shield, 
  User, 
  Building2, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  AlertCircle, 
  UserPlus, 
  LogIn, 
  Calendar, 
  MapPin, 
  Phone, 
  Briefcase, 
  CheckSquare, 
  Square,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { UserRole } from '../types/auth';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { LocationWidget } from '../components/common/LocationWidget';

export const LoginPage: React.FC = () => {
  const { t } = useLanguage();
  const [authMode, setAuthMode] = useState<'SIGN_IN' | 'SIGN_UP'>('SIGN_IN');
  const [userCategory, setUserCategory] = useState<'PUBLIC' | 'OFFICIAL'>('PUBLIC');
  
  // Sign In fields
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('OFFICER');

  // Public Sign Up fields
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [emailId, setEmailId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [gender, setGender] = useState('Female');
  const [occupation, setOccupation] = useState('Private Service');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [liveLocation, setLiveLocation] = useState<{ lat?: number; lng?: number; address?: string }>({});

  // Official Sign Up fields
  const [officialIdReg, setOfficialIdReg] = useState('');
  const [officialRoleReg, setOfficialRoleReg] = useState<UserRole>('OFFICER');
  const [departmentReg, setDepartmentReg] = useState('NHAA Protection Unit');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login, officialLogin, signup, officialSignup, getDashboardRoute } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Automatic Age Calculation from DOB
  const calculateAge = (dobStr: string): number => {
    if (!dobStr) return 0;
    const birthDate = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return Math.max(0, age);
  };

  const calculatedAge = calculateAge(dob);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!emailOrPhone.trim()) {
      setErrorMsg('Please enter your email, contact number, or official ID.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    try {
      if (userCategory === 'PUBLIC') {
        await login(emailOrPhone, password);
        const from = (location.state as any)?.from?.pathname || getDashboardRoute('PUBLIC');
        navigate(from, { replace: true });
      } else {
        await officialLogin(emailOrPhone, password);
        const from = (location.state as any)?.from?.pathname || getDashboardRoute(selectedRole);
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials or unauthorized access.');
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (userCategory === 'OFFICIAL') {
      if (!fullName.trim() || !officialIdReg.trim() || !emailId.trim() || !contactNo.trim() || !departmentReg.trim() || !regPassword) {
        setErrorMsg('Please fill in all required official registration fields.');
        return;
      }
      if (regPassword !== confirmPassword) {
        setErrorMsg('Password and Confirm Password do not match.');
        return;
      }

      const payload = {
        full_name: fullName,
        official_id: officialIdReg,
        email: emailId,
        contact_number: contactNo,
        requested_role: officialRoleReg,
        department: departmentReg,
        password: regPassword,
        confirm_password: confirmPassword,
      };

      const result = await officialSignup(payload);
      if (result.success) {
        setSuccessMsg('Your official account registration has been submitted and is pending administrator verification.');
      } else {
        setErrorMsg(result.message || 'Official ID could not be verified.');
      }
      return;
    }

    if (!fullName.trim() || !emailId.trim() || !contactNo.trim() || !dob || !regPassword) {
      setErrorMsg('Please fill in all required fields (Full Name, DOB, Contact No, Email ID, Password).');
      return;
    }

    if (!agreedTerms) {
      setErrorMsg('You must agree to the Terms and Conditions to register.');
      return;
    }

    const payload = {
      full_name: fullName,
      date_of_birth: dob,
      address: address || 'Address Not Provided',
      contact_number: contactNo,
      email: emailId,
      password: regPassword,
      confirm_password: regPassword,
      gender: gender,
      occupation: occupation,
      terms_accepted: agreedTerms,
      privacy_accepted: agreedTerms,
    };

    const result = await signup(payload);
    if (result.success) {
      setSuccessMsg('Registration successful! Redirecting to Victim Dashboard...');
      setTimeout(() => {
        navigate('/public/dashboard', { replace: true });
      }, 1000);
    } else {
      setErrorMsg(result.message || 'Error creating account. Please check your details.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-gov-red mx-auto flex items-center justify-center font-black text-xl shadow-md">
              NH
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">{t('portalAccessLogin')}</h2>
            <p className="text-xs text-slate-300">{t('safetyPrivacy')}</p>

            {/* Mode Switcher: Sign In vs Sign Up */}
            <div className="pt-3 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('SIGN_IN');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  authMode === 'SIGN_IN'
                    ? 'bg-gov-red text-white shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>{t('signIn')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('SIGN_UP');
                  setUserCategory('PUBLIC');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  authMode === 'SIGN_UP'
                    ? 'bg-gov-red text-white shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>{t('signUpRegister')}</span>
              </button>
            </div>
          </div>

          {/* Category Selector for both Sign In and Sign Up */}
          <div className="p-4 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block text-center mb-2">
              Who Are You?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setUserCategory('PUBLIC');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl font-bold text-xs transition-all ${
                  userCategory === 'PUBLIC'
                    ? 'bg-gov-red text-white shadow-md shadow-gov-red/20'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <User className="w-4 h-4" />
                <span>{t('publicVictimCategory')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserCategory('OFFICIAL');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl font-bold text-xs transition-all ${
                  userCategory === 'OFFICIAL'
                    ? 'bg-gov-red text-white shadow-md shadow-gov-red/20'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{t('officialStaffCategory')}</span>
              </button>
            </div>
          </div>

          {/* SIGN IN FORM */}
          {authMode === 'SIGN_IN' && (
            <form onSubmit={handleSignInSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2 border border-red-200 dark:border-red-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {userCategory === 'PUBLIC' ? (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Mobile Number / Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="e.g. public@example.com or 9876543210"
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      OTP or Password
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="password"
                        placeholder={t('enterPasswordPlaceholder')}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Official ID / Government Email
                    </label>
                    <div className="relative">
                      <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="e.g. OFF-001 or officer@nhaa.gov.in"
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Official Role Authorization
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                    >
                      <option value="OFFICER">👮 Officer (Triage & Case Management)</option>
                      <option value="COUNSELLOR">🧠 Counsellor (Psychological Trauma Support)</option>
                      <option value="ADMIN">🛡 System Admin (Portal Operations & Audit)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="password"
                        placeholder={t('enterOfficialPasswordPlaceholder')}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Authenticate & Enter Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* SIGN UP / REGISTRATION FORM */}
          {authMode === 'SIGN_UP' && (
            <form onSubmit={handleSignUpSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2 border border-red-200 dark:border-red-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 border border-emerald-200 dark:border-emerald-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {userCategory === 'OFFICIAL' ? (
                <>
                  {/* Info Box */}
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200 font-semibold">
                    <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <span>Official accounts require verification before accessing the official portal.</span>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Inspector Ramesh Singh"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  {/* Official ID */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Official ID *
                    </label>
                    <div className="relative">
                      <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. OFF-001, OFF-002, COU-001, ADM-001"
                        value={officialIdReg}
                        onChange={(e) => setOfficialIdReg(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Government / Official Email *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          placeholder="officer@nhaa.gov.in"
                          value={emailId}
                          onChange={(e) => setEmailId(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          required
                          placeholder="+91 98112 23344"
                          value={contactNo}
                          onChange={(e) => setContactNo(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Role & Department */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Official Role *
                      </label>
                      <select
                        value={officialRoleReg}
                        onChange={(e) => setOfficialRoleReg(e.target.value as UserRole)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      >
                        <option value="OFFICER">Officer</option>
                        <option value="COUNSELLOR">Counsellor</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Department / Organization *
                      </label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. NHAA Police HQ"
                          value={departmentReg}
                          onChange={(e) => setDepartmentReg(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Passwords */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Password *
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          placeholder="Create password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          placeholder="Confirm password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Register Official Account</span>
                  </button>
                </>
              ) : (
                <>
                  {/* 1. Full Name */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      {t('fullName')} *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder={t('enterFullNamePlaceholder')}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  {/* 2. DOB & Automatically Calculated Age */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Date of Birth (DOB) *
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="date"
                          required
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Age (Auto-Calculated)
                      </label>
                      <div className="p-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-gov-red flex items-center h-[38px]">
                        {dob ? `${calculatedAge} years old` : 'Select DOB above'}
                      </div>
                    </div>
                  </div>

                  {/* 3. Gender & Occupation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      >
                        <option value="Female">{t('female')}</option>
                        <option value="Male">{t('male')}</option>
                        <option value="Transgender">{t('transgender')}</option>
                        <option value="Non-binary">{t('nonBinary')}</option>
                        <option value="Prefer not to say">{t('preferNotToSay')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        {t('occupation')}
                      </label>
                      <select
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      >
                        <option value="Private Service">{t('privateService')}</option>
                        <option value="Government Service">{t('governmentService')}</option>
                        <option value="Student">{t('student')}</option>
                        <option value="Homemaker">{t('homemaker')}</option>
                        <option value="Self-Employed / Business">{t('selfEmployed')}</option>
                        <option value="Healthcare Worker">{t('healthcareWorker')}</option>
                        <option value="Other">{t('other')}</option>
                      </select>
                    </div>
                  </div>

                  {/* 4. Contact No & Email ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Contact No (Phone) *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={contactNo}
                          onChange={(e) => setContactNo(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Email ID *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          placeholder="name@example.com"
                          value={emailId}
                          onChange={(e) => setEmailId(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. Address */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      {t('address')}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder={t('enterAddressPlaceholder')}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  {/* 6. Live Location Widget */}
                  <LocationWidget
                    onLocationDetected={(lat, lng, locAddr) => setLiveLocation({ lat, lng, address: locAddr })}
                  />

                  {/* 7. Password */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      {t('createPasswordPlaceholder')} *
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="password"
                        required
                        placeholder={t('createPasswordPlaceholder')}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-gov-red"
                      />
                    </div>
                  </div>

                  {/* 8. Terms and Conditions */}
                  <div className="pt-2">
                    <label className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="mt-0.5 w-4 h-4 text-gov-red rounded focus:ring-gov-red"
                      />
                      <span className="text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                        I agree to the NHAA 14566 National Portal Data Privacy, Confidentiality, and Emergency Response Terms and Conditions.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gov-red hover:bg-gov-red-hover text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Complainant Account & Register</span>
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
