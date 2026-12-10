'use client';

import * as React from 'react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useCartStore } from '@/lib/stores/cart.store';
import { MiniCartDrawer } from './MiniCartDrawer';

export const OPEN_MINI_CART_EVENT = 'bazaar:open-mini-cart';

export function openMiniCartDrawer(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_MINI_CART_EVENT));
  }
}

export function CartBadge() {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);

  React.useEffect(() => {
    function handleOpenDrawer() {
      setDrawerOpen(true);
    }

    window.addEventListener(OPEN_MINI_CART_EVENT, handleOpenDrawer);
    return () => {
      window.removeEventListener(OPEN_MINI_CART_EVENT, handleOpenDrawer);
    };
  }, []);

  const totalCount = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const ariaLabel = hasHydrated
    ? `Open cart drawer, ${totalCount} ${totalCount === 1 ? 'item' : 'items'}`
    : 'Open shopping cart';

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={drawerOpen}
        aria-label={ariaLabel}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-surface sm:px-3"
      >
        <ShoppingBag className="h-4 w-4 text-secondary" aria-hidden="true" />
        <span className="hidden sm:inline">Cart</span>
        {hasHydrated ? (
          <span
            data-testid="cart-badge-count"
            className={cn(
              'inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tabular-nums transition-colors duration-150',
              totalCount > 0
                ? 'bg-accent text-accent-foreground'
                : 'bg-muted text-secondary'
            )}
          >
            {totalCount}
          </span>
        ) : null}
      </button>

      <MiniCartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
