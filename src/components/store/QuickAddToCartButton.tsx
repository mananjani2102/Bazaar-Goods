'use client';

import * as React from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCartActions } from '@/lib/cart-sync';
import { useCartStore } from '@/lib/stores/cart.store';

export interface QuickAddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
  className?: string;
}

export function QuickAddToCartButton({
  productId,
  name,
  price,
  image,
  variant,
  stock,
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
    label = `Max in cart (${stock})`;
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
