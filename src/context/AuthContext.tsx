import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types/auth';
import { api, setAuthToken, getAuthToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrPhone: string, password: string) => Promise<boolean>;
  officialLogin: (officialId: string, password: string) => Promise<boolean>;
  signup: (signupData: any) => Promise<{ success: boolean; message?: string }>;
  officialSignup: (signupData: any) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  getDashboardRoute: (role?: UserRole) => string;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapBackendUser = (u: any): User => ({
  id: String(u.id),
  name: u.full_name || u.name || 'User',
  email: u.email || '',
  role: (u.role || 'PUBLIC').toUpperCase() as UserRole,
  phone: u.contact_number || u.phone || '',
  dob: u.date_of_birth || u.dob || '',
  age: u.calculated_age ?? u.age,
  address: u.address || '',
  gender: u.gender || '',
  occupation: u.occupation || '',
  accountType: u.account_type || u.accountType || 'PUBLIC',
  isApproved: u.is_approved ?? u.isApproved ?? true,
  status: u.is_active !== false ? 'ACTIVE' : 'INACTIVE',
  createdAt: u.created_at || new Date().toISOString(),
  officialId: u.official_id || u.officialId,
  department: u.department,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const isAuthenticated = !!user;
  const role = user ? user.role : null;

  // Validate session on mount if token exists
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.auth.getMe()
        .then((userData) => {
          setUser(mapBackendUser(userData));
        })
        .catch(() => {
          setAuthToken(null);
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = async () => {
    try {
      const userData = await api.auth.getMe();
      setUser(mapBackendUser(userData));
    } catch (e) {
      console.error('Failed to refresh user profile', e);
    }
  };

  const login = async (emailOrPhone: string, password: string): Promise<boolean> => {
    try {
      const response = await api.auth.login(emailOrPhone, password);
      setAuthToken(response.access_token);
      setUser(mapBackendUser(response.user));
      return true;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const officialLogin = async (officialId: string, password: string): Promise<boolean> => {
    try {
      const response = await api.auth.officialLogin(officialId, password);
      setAuthToken(response.access_token);
      setUser(mapBackendUser(response.user));
      return true;
    } catch (error) {
      console.error('Official login error:', error);
      throw error;
    }
  };

  const signup = async (signupData: any): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await api.auth.signup(signupData);
      setAuthToken(response.access_token);
      setUser(mapBackendUser(response.user));
      return { success: true };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  const officialSignup = async (signupData: any): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await api.auth.officialSignup(signupData);
      // Notice: Do NOT automatically log in or authenticate an unapproved user!
      // Keep user state unauthenticated until approved by Admin.
      return { success: true };
    } catch (error: any) {
      console.error('Official signup error:', error);
      return { success: false, message: error.message || 'Official registration failed' };
    }
  };

  const logout = () => {
    api.auth.logout().catch(() => {});
    setAuthToken(null);
    setUser(null);
  };

  const getDashboardRoute = (targetRole?: UserRole): string => {
    const activeRole = targetRole || role;
    switch (activeRole) {
      case 'PUBLIC':
        return '/public/dashboard';
      case 'OFFICER':
        return '/officer/dashboard';
      case 'COUNSELLOR':
        return '/counsellor/dashboard';
      case 'ADMIN':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isLoading,
        login,
        officialLogin,
        signup,
        officialSignup,
        logout,
        getDashboardRoute,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
