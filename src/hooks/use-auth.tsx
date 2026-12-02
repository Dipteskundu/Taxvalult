'use client';

/**
 * Authentication state kept in memory (FR-AUTH-03: access token never touches
 * localStorage). The refresh cookie restores the session on page load.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setAccessToken } from '@/lib/api-client';
import type { PublicUser, SessionResponse } from '@/types';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: AuthStatus;
  user: PublicUser | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<PublicUser>;
  register: (input: {
    name: string;
    email: string;
    organizationName: string;
    password: string;
  }) => Promise<PublicUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<PublicUser | null>(null);
  const bootstrapped = useRef(false);

  /** Restore the session from the httpOnly refresh cookie on first load. */
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;

    (async () => {
      try {
        const refreshed = await fetch('/api/v1/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        if (refreshed.ok) {
          const data = (await refreshed.json()) as SessionResponse;
          setAccessToken(data.accessToken);
          setUser(data.user);
          setStatus('authenticated');
          return;
        }
      } catch {
        // fall through to anonymous
      }
      setAccessToken(null);
      setUser(null);
      setStatus('anonymous');
    })();
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    const data = await api.post<SessionResponse>('/auth/login', { email, password, rememberMe });
    setAccessToken(data.accessToken);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, []);

  const register = useCallback(
    async (input: { name: string; email: string; organizationName: string; password: string }) => {
      const data = await api.post<SessionResponse>('/auth/register', input);
      setAccessToken(data.accessToken);
      setUser(data.user);
      setStatus('authenticated');
      return data.user;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', undefined, { noRetry: true });
    } catch {
      // ignore: local session is cleared regardless
    }
    setAccessToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get<{ user: PublicUser }>('/auth/me');
      setUser(data.user);
      setStatus('authenticated');
    } catch {
      setAccessToken(null);
      setUser(null);
      setStatus('anonymous');
    }
  }, []);

  const value = useMemo(
    () => ({ status, user, login, register, logout, refreshUser }),
    [status, user, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
