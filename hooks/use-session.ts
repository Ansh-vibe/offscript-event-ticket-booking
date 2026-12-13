'use client';

import { useContext } from 'react';
import { SessionContext, type SessionContextValue } from '@/components/providers/session-provider';

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
