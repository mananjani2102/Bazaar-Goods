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

  const isLargeIcon = variant === 'icon' && size === 'lg';

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={ariaLabel}
      onClick={handleClick}
      className={cn(
        'group/wish relative inline-flex shrink-0 items-center justify-center rounded-md border transition-all duration-150 ease-[var(--ease-ui)] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]',
        isLargeIcon
          ? 'h-11 w-11'
          : 'h-8 w-8 bg-white/95 shadow-[0_1px_2px_rgba(21,21,19,0.08)] before:absolute before:-inset-1.5 before:content-[\'\'] sm:before:hidden',
        isSaved
          ? isLargeIcon
            ? 'border-[#1B4332] bg-[#EAF3EE] text-[#1B4332] hover:border-[#133124]'
            : 'border-[#1B4332] bg-white/95 text-[#1B4332] hover:border-[#133124]'
          : isLargeIcon
            ? 'border-[#CFCBC0] bg-white text-[#55534C] hover:border-[#151513] hover:text-[#151513]'
            : 'border-[#E6E3DB] bg-white/95 text-[#55534C] hover:border-[#151513] hover:text-[#151513]',
        className
      )}
    >
      <Heart
        className={cn(
          'h-4 w-4 transition-transform duration-150 ease-[var(--ease-ui)]',
          isSaved
            ? 'scale-105 fill-current'
            : 'group-hover/wish:scale-105 group-active/wish:scale-90'
        )}
        aria-hidden="true"
      />
    </button>
  );
}
