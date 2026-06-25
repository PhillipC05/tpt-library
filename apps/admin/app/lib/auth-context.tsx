'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { getApiClient } from './api';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, token: null, loading: true });

  useEffect(() => {
    const token = localStorage.getItem('tpt_admin_token');
    const userJson = localStorage.getItem('tpt_admin_user');
    if (token && userJson) {
      try {
        setState({ user: JSON.parse(userJson) as User, token, loading: false });
      } catch {
        localStorage.removeItem('tpt_admin_token');
        localStorage.removeItem('tpt_admin_user');
        setState({ user: null, token: null, loading: false });
      }
    } else {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const client = getApiClient();
    const result = await client.auth.login(email, password);
    const staffRoles = ['LIBRARIAN', 'ADMINISTRATOR', 'SYSTEM'];
    const hasStaffRole = result.user.roles?.some((r) => staffRoles.includes(r));
    if (!hasStaffRole) {
      throw new ApiError(403, 'Access denied. Staff credentials required.');
    }
    localStorage.setItem('tpt_admin_token', result.accessToken);
    localStorage.setItem('tpt_admin_user', JSON.stringify(result.user));
    setState({ user: result.user, token: result.accessToken, loading: false });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('tpt_admin_token');
    localStorage.removeItem('tpt_admin_user');
    setState({ user: null, token: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}

export { ApiError };
