'use client';

import type * as React from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useWishlistStore } from '@/lib/stores/wishlist.store';

export interface WishlistButtonProps {
  productId: string;
  productName: string;
  variant?: 'icon' | 'button';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onToggle?: (productId: string, nextWishlisted: boolean) => void;
}

export function WishlistButton({
  productId,
  productName,
  variant = 'icon',
  size = 'md',
  className,
  onToggle,
}: WishlistButtonProps) {
  const normalizedId = productId.trim();
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);
  const isSaved = useWishlistStore(
    (state) =>
      state.hasHydrated &&
      Boolean(normalizedId) &&
      state.productIds.includes(normalizedId)
  );
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  const ariaLabel = isSaved
    ? `Remove ${productName} from wishlist`
    : `Save ${productName} to wishlist`;

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!hasHydrated || !normalizedId) {
      return;
    }

    const nextWishlisted = !isSaved;
    toggleItem(normalizedId);
    onToggle?.(normalizedId, nextWishlisted);
  }

  if (variant === 'button') {
    return (
      <Button
        type="button"
        variant="outline"
        size={size}
        aria-pressed={isSaved}
        aria-label={ariaLabel}
        onClick={handleClick}
        className={className}
      >
        <Heart
          className={cn(
            'h-4 w-4 shrink-0',
            isSaved ? 'fill-current text-accent' : 'text-secondary'
          )}
          aria-hidden="true"
        />
        <span>{isSaved ? 'Saved' : 'Save'}</span>
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={ariaLabel}
      onClick={handleClick}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background text-secondary transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        isSaved
          ? 'border-accent bg-accent-subtle text-accent hover:bg-accent-subtle'
          : 'border-border hover:border-border-strong hover:bg-surface hover:text-foreground',
        className
      )}
    >
      <Heart
        className={cn('h-4 w-4', isSaved ? 'fill-current' : undefined)}
        aria-hidden="true"
      />
    </button>
  );
}
