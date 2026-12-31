import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';
import type { BusinessProfile, SafeUser, StudentProfile, UserRole } from '../types';

interface AuthContextValue {
  user: SafeUser | null;
  studentProfile: StudentProfile | null;
  businessProfile: BusinessProfile | null;
  loading: boolean;
  dataMode: 'demo' | 'postgres' | 'unknown';
  login: (email: string, password: string) => Promise<SafeUser>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Exclude<UserRole, 'admin'>;
    businessName?: string;
    businessType?: string;
    college?: string;
  }) => Promise<SafeUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataMode, setDataMode] = useState<'demo' | 'postgres' | 'unknown'>('unknown');

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setStudentProfile(null);
      setBusinessProfile(null);
      return;
    }
    try {
      const res = await apiRequest<{
        user: SafeUser;
        studentProfile: StudentProfile | null;
        businessProfile: BusinessProfile | null;
      }>('/auth/me');
      setUser(res.user);
      setStudentProfile(res.studentProfile);
      setBusinessProfile(res.businessProfile);
    } catch {
      setStoredToken(null);
      setUser(null);
      setStudentProfile(null);
      setBusinessProfile(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const health = await apiRequest<{ dataMode: 'demo' | 'postgres' }>('/health');
        if (mounted) setDataMode(health.dataMode);
      } catch {
        if (mounted) setDataMode('unknown');
      }
      await refreshUser();
      if (mounted) setLoading(false);
    }
    init();
    return () => {
      mounted = false;
    };
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: SafeUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    await refreshUser();
    return res.user;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Exclude<UserRole, 'admin'>;
    businessName?: string;
    businessType?: string;
    college?: string;
  }) => {
    const res = await apiRequest<{ token: string; user: SafeUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(res.token);
    await refreshUser();
    return res.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setStudentProfile(null);
    setBusinessProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        businessProfile,
        loading,
        dataMode,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
