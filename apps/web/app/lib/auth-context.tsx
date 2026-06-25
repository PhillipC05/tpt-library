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
  register: (email: string, displayName: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, token: null, loading: true });

  useEffect(() => {
    const token = localStorage.getItem('tpt_token');
    const userJson = localStorage.getItem('tpt_user');
    if (token && userJson) {
      try {
        setState({ user: JSON.parse(userJson) as User, token, loading: false });
      } catch {
        localStorage.removeItem('tpt_token');
        localStorage.removeItem('tpt_user');
        setState({ user: null, token: null, loading: false });
      }
    } else {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const client = getApiClient();
    const result = await client.auth.login(email, password);
    localStorage.setItem('tpt_token', result.accessToken);
    localStorage.setItem('tpt_user', JSON.stringify(result.user));
    setState({ user: result.user, token: result.accessToken, loading: false });
  }, []);

  const register = useCallback(async (email: string, displayName: string, password: string) => {
    const client = getApiClient();
    await client.auth.register({ name: displayName, email, password });
    await login(email, password);
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem('tpt_token');
    localStorage.removeItem('tpt_user');
    setState({ user: null, token: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { ApiError };
