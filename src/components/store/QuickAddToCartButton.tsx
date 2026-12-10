'use client';

import * as React from 'react';
import { Check, Loader2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useCartActions } from '@/lib/cart-sync';
import { useCartStore } from '@/lib/stores/cart.store';

export interface QuickAddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
  tone?: 'primary' | 'card';
  className?: string;
}

export function QuickAddToCartButton({
  productId,
  name,
  price,
  image,
  variant,
  stock,
  tone = 'primary',
  className,
}: QuickAddToCartButtonProps) {
  const { addItem } = useCartActions();
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const existingQty = useCartStore((state) => {
    if (!state.hasHydrated) return 0;
    const match = state.items.find(
      (entry) =>
        entry.productId === productId && entry.variant.trim() === variant.trim()
    );
    return match?.quantity ?? 0;
  });

  const [feedback, setFeedback] = React.useState<'added' | 'max' | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  React.useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [feedback]);

  const isOutOfStock = stock <= 0;
  const atStockLimit = hasHydrated && !isOutOfStock && existingQty >= stock;

  async function handleClick() {
    if (isOutOfStock || atStockLimit || isPending) {
      if (atStockLimit) {
        setFeedback('max');
      }
      return;
    }

    setIsPending(true);
    try {
      const outcome = await addItem({
        productId,
        name,
        price,
        image,
        variant,
        quantity: 1,
        stock,
      });

      if (outcome.alreadyAtMax) {
        setFeedback('max');
      } else if (outcome.ok) {
        setFeedback('added');
      }
    } finally {
      setIsPending(false);
    }
  }

  let label = 'Add to Cart';
  if (isOutOfStock) {
    label = 'Out of stock';
  } else if (feedback === 'added') {
    label = 'Added';
  } else if (atStockLimit || feedback === 'max') {
    label = tone === 'card' ? `Max (${stock})` : `Max in cart (${stock})`;
  }

  if (tone === 'card') {
    return (
      <button
        type="button"
        disabled={isOutOfStock || atStockLimit || isPending}
        aria-busy={isPending || undefined}
        onClick={handleClick}
        aria-label={
          isOutOfStock
            ? `${name} is out of stock`
            : `Add ${name} (${variant}) to cart`
        }
        className={cn(
          'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 ease-[var(--ease-ui)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 sm:h-8',
          feedback === 'added'
            ? 'border-[#C4DDD0] bg-[#EAF3EE] text-[#1B4332]'
            : isOutOfStock || atStockLimit || feedback === 'max'
              ? 'border-[#E6E3DB] bg-[#F3F1EC] text-[#55534C]'
              : 'border-[#E6E3DB] bg-[#F3F1EC] text-[#151513] group-hover:border-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white hover:border-[#133124] hover:bg-[#133124] hover:text-white',
          className
        )}
      >
        {isPending ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
        ) : feedback === 'added' ? (
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : null}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant={feedback === 'added' ? 'secondary' : 'primary'}
      size="sm"
      disabled={isOutOfStock || atStockLimit}
      loading={isPending}
      onClick={handleClick}
      aria-label={
        isOutOfStock
          ? `${name} is out of stock`
          : `Add ${name} (${variant}) to cart`
      }
      className={className}
    >
      {!isPending ? (
        feedback === 'added' ? (
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )
      ) : null}
      <span>{label}</span>
    </Button>
  );
}
