import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { HelpPage } from './pages/HelpPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { PrivacyPage } from './pages/PrivacyPage';

// Public Victim Pages
import { PublicDashboard } from './pages/public/PublicDashboard';
import { VoiceAssessment } from './pages/public/VoiceAssessment';
import { ChatAssessment } from './pages/public/ChatAssessment';
import { PatientSelfAssessment } from './pages/public/PatientSelfAssessment';
import { PublicCases } from './pages/public/PublicCases';
import { PublicCaseDetail } from './pages/public/PublicCaseDetail';
import { PublicSupport } from './pages/public/PublicSupport';
import { PublicProfile } from './pages/public/PublicProfile';
import { PublicCounsellingSession } from './pages/public/PublicCounsellingSession';
import { PublicLegalAid } from './pages/public/PublicLegalAid';
import { PublicPsychologicalSupport } from './pages/public/PublicPsychologicalSupport';

// Officer Pages
import { OfficerDashboard } from './pages/officer/OfficerDashboard';
import { OfficerCases } from './pages/officer/OfficerCases';
import { OfficerCaseDetail } from './pages/officer/OfficerCaseDetail';
import { OfficerAnalytics } from './pages/officer/OfficerAnalytics';
import { OfficerReferrals } from './pages/officer/OfficerReferrals';

// Counsellor Pages
import { CounsellorDashboard } from './pages/counsellor/CounsellorDashboard';
import { CounsellorCases } from './pages/counsellor/CounsellorCases';
import { CounsellorCaseDetail } from './pages/counsellor/CounsellorCaseDetail';
import { CounsellorSessions } from './pages/counsellor/CounsellorSessions';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';
import { AdminSettings } from './pages/admin/AdminSettings';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketing & Common Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/home" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/emergency" element={<EmergencyPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* PUBLIC / VICTIM PORTAL */}
              <Route
                path="/public/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PublicDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/self-assessment"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PatientSelfAssessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/assessment"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <ChatAssessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/assessment/voice"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <VoiceAssessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/assessment/chat"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <ChatAssessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/cases"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PublicCases />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/cases/:id"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PublicCaseDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/support"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC', 'COUNSELLOR', 'counsellor']}>
                    <PublicSupport />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/legal-aid"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC', 'COUNSELLOR', 'counsellor']}>
                    <PublicLegalAid />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/psychological-support"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC', 'COUNSELLOR', 'counsellor']}>
                    <PublicPsychologicalSupport />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/counselling/session/:id"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC', 'COUNSELLOR', 'counsellor']}>
                    <PublicCounsellingSession />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/profile"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PublicProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/public/notifications"
                element={
                  <ProtectedRoute allowedRoles={['PUBLIC']}>
                    <PublicDashboard />
                  </ProtectedRoute>
                }
              />

              {/* OFFICER PORTAL */}
              <Route
                path="/officer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['OFFICER']}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/cases"
                element={
                  <ProtectedRoute allowedRoles={['OFFICER']}>
                    <OfficerCases />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/cases/:id"
                element={
                  <ProtectedRoute allowedRoles={['OFFICER']}>
                    <OfficerCaseDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/analytics"
                element={
                  <ProtectedRoute allowedRoles={['OFFICER']}>
                    <OfficerAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/referrals"
                element={
                  <ProtectedRoute allowedRoles={['OFFICER']}>
                    <OfficerReferrals />
                  </ProtectedRoute>
                }
              />

              {/* COUNSELLOR PORTAL */}
              <Route
                path="/counsellor"
                element={
                  <ProtectedRoute allowedRoles={['COUNSELLOR', 'counsellor']}>
                    <CounsellorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/counsellor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['COUNSELLOR', 'counsellor']}>
                    <CounsellorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/counsellor/cases"
                element={
                  <ProtectedRoute allowedRoles={['COUNSELLOR']}>
                    <CounsellorCases />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/counsellor/cases/:id"
                element={
                  <ProtectedRoute allowedRoles={['COUNSELLOR']}>
                    <CounsellorCaseDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/counsellor/sessions"
                element={
                  <ProtectedRoute allowedRoles={['COUNSELLOR']}>
                    <CounsellorSessions />
                  </ProtectedRoute>
                }
              />

              {/* ADMIN PORTAL */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminUsers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminAuditLogs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminSettings />
                  </ProtectedRoute>
                }
              />

              {/* Fallback Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};
