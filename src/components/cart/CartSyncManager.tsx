'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  AUTH_LOGIN_EVENT,
  AUTH_LOGOUT_EVENT,
} from '@/components/auth/AuthSessionProvider';
import {
  clearLocalCartOnLogout,
  markAuthLoginStarted,
  markSessionUnauthenticated,
  syncSessionCart,
} from '@/lib/cart-sync';
import { useCartStore } from '@/lib/stores/cart.store';

export function CartSyncManager() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((state) => state.hasHydrated);

  React.useEffect(() => {
    function handleAuthLogin() {
      markAuthLoginStarted();
    }

    function handleAuthLogout() {
      clearLocalCartOnLogout();
    }

    window.addEventListener(AUTH_LOGIN_EVENT, handleAuthLogin);
    window.addEventListener(AUTH_LOGOUT_EVENT, handleAuthLogout);

    return () => {
      window.removeEventListener(AUTH_LOGIN_EVENT, handleAuthLogin);
      window.removeEventListener(AUTH_LOGOUT_EVENT, handleAuthLogout);
    };
  }, []);

  const userId =
    status === 'authenticated' && typeof session?.user?.id === 'string'
      ? session.user.id
      : null;

  React.useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (status === 'loading') {
      return;
    }

    if (status === 'unauthenticated' || !userId) {
      markSessionUnauthenticated();
      return;
    }

    void syncSessionCart(userId, () => {
      router.refresh();
    });
  }, [hasHydrated, router, status, userId]);

  return null;
}
