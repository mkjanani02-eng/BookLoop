import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { StudentProfile } from '../types';

interface AuthContextValue {
  user: StudentProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    studentId: string;
    department: string;
    yearOfStudy: string;
    password: string;
  }) => Promise<void>;
  demoLogin: (email?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('bookloop_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await api.getCurrentUser();
      setUser(profile);
    } catch {
      localStorage.removeItem('bookloop_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('bookloop_token', res.token);
    setUser(res.user);
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    studentId: string;
    department: string;
    yearOfStudy: string;
    password: string;
  }) => {
    const res = await api.register(payload);
    localStorage.setItem('bookloop_token', res.token);
    setUser(res.user);
  };

  const demoLogin = async (email?: string) => {
    const res = await api.demoLogin(email);
    localStorage.setItem('bookloop_token', res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('bookloop_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, demoLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
