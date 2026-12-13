'use client';

import { createContext, useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { UNAUTHORIZED_EVENT } from '@/lib/api';
import { clearStoredSession, getSessionSnapshot, subscribeToSession, writeStoredSession, type StoredSession } from '@/lib/session-storage';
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
  // Storage is browser-only: the server snapshot is signed-out, and hydration
  // swaps in the stored session from the external store.
  const session = useSyncExternalStore(subscribeToSession, getSessionSnapshot, () => null);
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const endSession = useCallback((message?: string) => {
    clearStoredSession();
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
