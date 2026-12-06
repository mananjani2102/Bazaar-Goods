'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { WishlistButton } from '@/components/store/WishlistButton';
import { Button } from '@/components/ui/Button';
import { useCartActions } from '@/lib/cart-sync';
import { cn } from '@/lib/cn';
import { getValidVariants } from '@/lib/product-variants';
import { useCartStore } from '@/lib/stores/cart.store';
import type { ProductVariant } from '@/types';

export interface ProductAddToCartPayload {
  productId: string;
  productName: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ProductDetailActionsProps {
  productId: string;
  productName: string;
  price: number;
  stock: number;
  image: string;
  variants: ProductVariant[];
  onAddToCart?: (payload: ProductAddToCartPayload) => void;
  onToggleWishlist?: (productId: string) => void;
}

function buildInitialSelections(
  variants: ProductVariant[]
): Record<string, string> {
  const initial: Record<string, string> = {};
  for (const variant of variants) {
    if (variant.options.length > 0) {
      initial[variant.name] = variant.options[0];
    }
  }
  return initial;
}

export function ProductDetailActions({
  productId,
  productName,
  price,
  stock,
  image,
  variants,
  onAddToCart,
  onToggleWishlist,
}: ProductDetailActionsProps) {
  const { addItem } = useCartActions();
  const hasHydrated = useCartStore((state) => state.hasHydrated);

  const validVariants = React.useMemo(
    () => getValidVariants(variants),
    [variants]
  );

  const [selectedOptions, setSelectedOptions] = React.useState<
    Record<string, string>
  >(() => buildInitialSelections(validVariants));

  const [quantity, setQuantity] = React.useState<number>(stock > 0 ? 1 : 0);
  const [isAdding, setIsAdding] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const isOutOfStock = stock <= 0;
  const activeQuantity = isOutOfStock
    ? 0
    : Math.min(Math.max(1, quantity), stock);

  const resolvedSelections = React.useMemo(() => {
    const resolved: Record<string, string> = {};
    for (const variant of validVariants) {
      const candidate = selectedOptions[variant.name];
      resolved[variant.name] =
        candidate && variant.options.includes(candidate)
          ? candidate
          : variant.options[0];
    }
    return resolved;
  }, [validVariants, selectedOptions]);

  const selectedVariantLabel = React.useMemo(() => {
    if (validVariants.length === 0) {
      return 'Standard';
    }
    return validVariants
      .map((variant) => resolvedSelections[variant.name] ?? '')
      .filter(Boolean)
      .join(' / ');
  }, [validVariants, resolvedSelections]);

  const existingCartQty = useCartStore((state) => {
    if (!state.hasHydrated) return 0;
    const match = state.items.find(
      (entry) =>
        entry.productId === productId &&
        entry.variant.trim() === selectedVariantLabel.trim()
    );
    return match?.quantity ?? 0;
  });

  function handleDecrement() {
    if (isOutOfStock) return;
    setFeedback(null);
    setQuantity(Math.max(1, activeQuantity - 1));
  }

  function handleIncrement() {
    if (isOutOfStock) return;
    setFeedback(null);
    setQuantity(Math.min(stock, activeQuantity + 1));
  }

  async function handleAddToCartClick() {
    if (isOutOfStock || isAdding) {
      return;
    }

    setIsAdding(true);
    setFeedback(null);

    try {
      const payload: ProductAddToCartPayload = {
        productId,
        productName,
        price,
        image,
        variant: selectedVariantLabel,
        quantity: activeQuantity,
        stock,
      };

      const outcome = await addItem({
        productId,
        name: productName,
        price,
        image,
        variant: selectedVariantLabel,
        quantity: activeQuantity,
        stock,
      });

      onAddToCart?.(payload);

      if (!outcome.ok) {
        setFeedback({
          type: 'error',
          message:
            outcome.errorMessage ??
            'Unable to add this product to your cart right now.',
        });
        return;
      }

      if (outcome.warnings.length > 0) {
        setFeedback({
          type: 'warning',
          message: outcome.warnings[0],
        });
        return;
      }

      if (outcome.alreadyAtMax) {
        setFeedback({
          type: 'warning',
          message: `Maximum available stock (${stock}) is already in your cart.`,
        });
        return;
      }

      if (outcome.clampedToStock) {
        setFeedback({
          type: 'warning',
          message: `Added to cart. Quantity capped at available stock (${stock}).`,
        });
        return;
      }

      setFeedback({
        type: 'success',
        message: `Added ${activeQuantity} ${activeQuantity === 1 ? 'item' : 'items'} (${selectedVariantLabel}) to cart.`,
      });
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="space-y-5">
      {validVariants.length > 0 ? (
        <div className="space-y-4">
          {validVariants.map((variant) => {
            const currentOption =
              resolvedSelections[variant.name] ?? variant.options[0];
            return (
              <div key={variant.name} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-foreground">
                    {variant.name}
                  </span>
                  <span className="font-medium text-secondary">
                    {currentOption}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variant.options.map((option) => {
                    const isSelected = currentOption === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setFeedback(null);
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [variant.name]: option,
                          }));
                        }}
                        className={cn(
                          'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                          isSelected
                            ? 'border-accent bg-accent-subtle text-accent'
                            : 'border-border-strong bg-background text-foreground hover:bg-surface'
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-foreground">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-md border border-border-strong bg-background">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={isOutOfStock || activeQuantity <= 1}
            aria-label="Decrease quantity"
            className="inline-flex h-10 w-10 items-center justify-center border-r border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            aria-label={`Quantity ${activeQuantity}`}
            className="inline-flex h-10 min-w-12 items-center justify-center px-3 text-sm font-medium text-foreground tabular-nums"
          >
            {activeQuantity}
          </span>
          <button
            type="button"
            onClick={handleIncrement}
            disabled={isOutOfStock || activeQuantity >= stock}
            aria-label="Increase quantity"
            className="inline-flex h-10 w-10 items-center justify-center border-l border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {!isOutOfStock ? (
          <p className="text-xs text-secondary">
            Maximum available: {stock}
            {hasHydrated && existingCartQty > 0
              ? ` (${existingCartQty} currently in cart)`
              : ''}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={isOutOfStock}
          loading={isAdding}
          onClick={handleAddToCartClick}
          className="flex-1"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{isOutOfStock ? 'Out of stock' : 'Add to Cart'}</span>
        </Button>

        <WishlistButton
          productId={productId}
          productName={productName}
          variant="button"
          size="lg"
          onToggle={(id) => onToggleWishlist?.(id)}
        />
      </div>

      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={cn(
            'flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs',
            feedback.type === 'success'
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : feedback.type === 'warning'
                ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
          )}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span className="font-medium">{feedback.message}</span>
          </div>
          {feedback.type !== 'error' ? (
            <Link href="/cart" className="font-semibold underline">
              View cart
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
