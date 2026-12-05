'use client';

import * as React from 'react';
import { clearCartSyncWarnings } from '@/lib/cart-sync';
import { useCartStore } from '@/lib/stores/cart.store';

export function ClearLocalCartOnMount() {
  const clearCart = useCartStore((state) => state.clearCart);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const hasClearedRef = React.useRef(false);

  React.useEffect(() => {
    if (!hasHydrated || hasClearedRef.current) {
      return;
    }
    hasClearedRef.current = true;
    clearCart();
    clearCartSyncWarnings();
  }, [clearCart, hasHydrated]);

  return null;
}
