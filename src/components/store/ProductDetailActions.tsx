'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { openMiniCartDrawer } from '@/components/cart/CartBadge';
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
        message: `Added to cart (${activeQuantity} x ${selectedVariantLabel}).`,
      });
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="mt-6">
      {validVariants.length > 0 ? (
        <div className="space-y-4">
          {validVariants.map((variant) => {
            const currentOption =
              resolvedSelections[variant.name] ?? variant.options[0];
            return (
              <div key={variant.name} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-[0.06em] text-[#55534C]">
                    {variant.name}
                  </span>
                  <span className="font-medium text-[#151513]">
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
                          'min-h-[44px] rounded-md border px-3.5 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:min-h-[38px]',
                          isSelected
                            ? 'border-[#1B4332] bg-[#EAF3EE] font-medium text-[#1B4332]'
                            : 'border-[#CFCBC0] bg-white text-[#151513] hover:border-[#151513]'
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

      <div className="mt-6 flex items-stretch gap-2.5">
        <div
          aria-label="Quantity selector"
          className="inline-flex h-11 shrink-0 items-center rounded-md border border-[#CFCBC0] bg-white"
        >
          <button
            type="button"
            onClick={handleDecrement}
            disabled={isOutOfStock || activeQuantity <= 1}
            aria-label="Decrease quantity"
            className="inline-flex h-full w-10 items-center justify-center border-r border-[#E6E3DB] text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            aria-label={`Quantity ${activeQuantity}`}
            className="inline-flex h-full min-w-10 items-center justify-center px-2.5 text-sm font-semibold text-[#151513] tabular-nums"
          >
            {activeQuantity}
          </span>
          <button
            type="button"
            onClick={handleIncrement}
            disabled={isOutOfStock || activeQuantity >= stock}
            aria-label="Increase quantity"
            className="inline-flex h-full w-10 items-center justify-center border-l border-[#E6E3DB] text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={isOutOfStock}
          loading={isAdding}
          onClick={handleAddToCartClick}
          className="h-11 min-w-0 flex-1 bg-[#1B4332] px-3 text-sm font-medium text-white hover:bg-[#133124] sm:px-5 sm:text-[15px]"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {isOutOfStock ? 'Out of stock' : 'Add to Cart'}
          </span>
        </Button>

        <WishlistButton
          productId={productId}
          productName={productName}
          variant="icon"
          size="lg"
          onToggle={(id) => onToggleWishlist?.(id)}
        />
      </div>

      {!isOutOfStock ? (
        <p className="mt-2 text-xs text-[#55534C] tabular-nums">
          Available stock: {stock}
          {hasHydrated && existingCartQty > 0
            ? ` · ${existingCartQty} currently in cart`
            : ''}
        </p>
      ) : null}

      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={cn(
            'mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-md border px-3.5 py-2.5 text-xs',
            feedback.type === 'success'
              ? 'border-[#C5E0D1] bg-[#ECF5F0] text-[#15573B]'
              : feedback.type === 'warning'
                ? 'border-[#EED8A8] bg-[#FDF6E8] text-[#8A5209]'
                : 'border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]'
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span className="font-medium">{feedback.message}</span>
          </div>

          {feedback.type !== 'error' ? (
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={openMiniCartDrawer}
                className="font-semibold underline underline-offset-2 transition-colors duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                Open mini-cart
              </button>
              <Link
                href="/cart"
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 transition-colors duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                <span>View cart</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
