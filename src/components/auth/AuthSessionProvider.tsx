'use client';

import * as React from 'react';
import { SessionProvider } from 'next-auth/react';

export const AUTH_LOGIN_EVENT = 'bazaar:auth-login';
export const AUTH_LOGOUT_EVENT = 'bazaar:auth-logout';

/**
 * Dispatched after a client-triggered login so listeners can sync state.
 */
export function emitAuthLogin(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_LOGIN_EVENT));
  }
}

/**
 * Dispatched right before logout so listeners (such as Prompt 6 cart sync) can clear local state.
 */
export function emitAuthLogout(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
  }
}

interface SessionSyncContextValue {
  syncServerUser: (userId: string | null) => void;
}

const SessionSyncContext = React.createContext<SessionSyncContextValue | null>(
  null
);

export function useSessionSync(userId: string | null): void {
  const context = React.useContext(SessionSyncContext);

  React.useEffect(() => {
    context?.syncServerUser(userId);
  }, [context, userId]);
}

export function AuthSessionProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sessionGeneration, setSessionGeneration] = React.useState(0);
  const lastKnownUserIdRef = React.useRef<string | null | undefined>(undefined);

  const syncServerUser = React.useCallback((userId: string | null) => {
    const previous = lastKnownUserIdRef.current;
    lastKnownUserIdRef.current = userId;

    if (previous !== undefined && previous !== userId) {
      setSessionGeneration((prev) => prev + 1);
    }
  }, []);

  React.useEffect(() => {
    function handleAuthLogin() {
      setSessionGeneration((prev) => prev + 1);
    }

    window.addEventListener(AUTH_LOGIN_EVENT, handleAuthLogin);
    return () => {
      window.removeEventListener(AUTH_LOGIN_EVENT, handleAuthLogin);
    };
  }, []);

  const syncContextValue = React.useMemo(
    () => ({ syncServerUser }),
    [syncServerUser]
  );

  return (
    <SessionSyncContext.Provider value={syncContextValue}>
      <SessionProvider key={sessionGeneration}>{children}</SessionProvider>
    </SessionSyncContext.Provider>
  );
}
