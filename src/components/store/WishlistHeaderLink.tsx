'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '@/lib/stores/wishlist.store';

export function WishlistHeaderLink() {
  const productIds = useWishlistStore((state) => state.productIds);
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);

  const count = hasHydrated ? productIds.length : 0;
  const ariaLabel = hasHydrated
    ? `Wishlist, ${count} ${count === 1 ? 'item' : 'items'}`
    : 'Wishlist';

  return (
    <Link
      href="/wishlist"
      aria-label={ariaLabel}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
    >
      <Heart className="h-4 w-4" aria-hidden="true" />
      {hasHydrated && count > 0 ? (
        <span
          data-testid="wishlist-badge-count"
          className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-accent px-1 text-[10px] font-semibold leading-none text-accent-foreground tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
