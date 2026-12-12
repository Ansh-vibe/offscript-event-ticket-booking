'use client';

import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { UNAUTHORIZED_EVENT } from '@/lib/api';
import { clearStoredSession, readStoredSession, writeStoredSession, type StoredSession } from '@/lib/session-storage';
import type { AuthResponse, SessionUser } from '@/lib/types';

export interface SessionContextValue {
  ready: boolean;
  token: string | null;
  user: SessionUser | null;
  notice: string | null;
  startSession: (auth: AuthResponse) => void;
  endSession: (message?: string) => void;
  dismissNotice: () => void;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

const EXPIRED_MESSAGE = 'Your session has expired. Sign in again to continue.';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Storage is browser-only, so the session is read after hydration to keep server and client markup identical.
  useEffect(() => {
    setSession(readStoredSession());
    setReady(true);
  }, []);

  const endSession = useCallback((message?: string) => {
    clearStoredSession();
    setSession(null);
    setNotice(message ?? null);
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      endSession(EXPIRED_MESSAGE);
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [endSession]);

  const startSession = useCallback((auth: AuthResponse) => {
    const next: StoredSession = { token: auth.accessToken, user: auth.user };
    writeStoredSession(next);
    setSession(next);
    setNotice(null);
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<SessionContextValue>(
    () => ({
      ready,
      token: session?.token ?? null,
      user: session?.user ?? null,
      notice,
      startSession,
      endSession,
      dismissNotice,
    }),
    [ready, session, notice, startSession, endSession, dismissNotice],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
