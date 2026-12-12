import type { SessionUser } from './types';

// The access token lives in localStorage for this bearer-token design. It is readable by any script
// on the origin, so the app avoids third-party scripts and renders all user content as text (not HTML).
const STORAGE_KEY = 'offscript.session';

export interface StoredSession {
  token: string;
  user: SessionUser;
}

function readExpiry(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const claims = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof claims.exp === 'number' ? claims.exp * 1000 : null;
  } catch {
    return null;
  }
}

// Client-side expiry check is only a UX shortcut; the API verifies the signature on every request.
export function isTokenExpired(token: string, now: number = Date.now()): boolean {
  const expiresAt = readExpiry(token);
  return expiresAt === null || expiresAt <= now;
}

export function readStoredSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.token !== 'string' || !parsed.user || isTokenExpired(parsed.token)) {
      clearStoredSession();
      return null;
    }
    return { token: parsed.token, user: parsed.user };
  } catch {
    clearStoredSession();
    return null;
  }
}

export function writeStoredSession(session: StoredSession): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage can be unavailable (for example in restricted browser modes); the session then lasts for this page only.
  }
}

export function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
