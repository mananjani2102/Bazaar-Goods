'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  clearCartSyncWarnings,
  useCartActions,
  useCartSyncWarnings,
} from '@/lib/cart-sync';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShippingFee,
  formatCurrency,
} from '@/lib/config';
import { useCartStore } from '@/lib/stores/cart.store';

export interface MiniCartDrawerProps {
  open: boolean;
  onClose: () => void;
}

function MiniCartDrawerContent({
  onClose,
}: {
  onClose: () => void;
}) {
  const router = useRouter();
  const titleId = React.useId();
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const warnings = useCartSyncWarnings();
  const {
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    waitForPendingSync,
    isAuthenticated,
    isAuthLoading,
  } = useCartActions();

  const [isProceeding, setIsProceeding] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const totalItems = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const subtotal = hasHydrated
    ? items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    : 0;
  const shippingFee = calculateShippingFee(subtotal);
  const estimatedTotal = subtotal + shippingFee;
  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgressPct =
    subtotal <= 0
      ? 0
      : Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  async function handleIncrease(productId: string, variant: string) {
    setActionError(null);
    const result = await increaseQuantity(productId, variant);
    if (!result.ok && result.errorMessage) {
      setActionError(result.errorMessage);
    }
  }

  async function handleDecrease(productId: string, variant: string) {
    setActionError(null);
    const result = await decreaseQuantity(productId, variant);
    if (!result.ok && result.errorMessage) {
      setActionError(result.errorMessage);
    }
  }

  async function handleRemove(productId: string, variant: string) {
    setActionError(null);
    const result = await removeItem(productId, variant);
    if (!result.ok && result.errorMessage) {
      setActionError(result.errorMessage);
    }
  }

  async function handleProceedToCheckout() {
    setActionError(null);

    if (!isAuthenticated) {
      onClose();
      router.push('/login?callbackUrl=/checkout');
      return;
    }

    setIsProceeding(true);
    try {
      await waitForPendingSync();
      onClose();
      router.push('/checkout');
    } catch {
      setActionError('Unable to prepare checkout right now. Please try again.');
      setIsProceeding(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#151513]/45 transition-opacity duration-200"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-baseline gap-2">
            <h2
              id={titleId}
              className="text-base font-semibold tracking-[-0.015em] text-foreground"
            >
              Your Cart
            </h2>
            {hasHydrated ? (
              <span className="text-xs font-medium text-subtle-text tabular-nums">
                ({totalItems} {totalItems === 1 ? 'item' : 'items'})
              </span>
            ) : null}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {hasHydrated ? (
          <div className="border-b border-border bg-canvas px-5 py-3">
            {items.length === 0 ? (
              <p className="text-xs text-secondary tabular-nums">
                Free Cash on Delivery shipping on orders of{' '}
                {formatCurrency(FREE_SHIPPING_THRESHOLD)} or more.
              </p>
            ) : amountForFreeShipping === 0 ? (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#15573B]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Unlocked free Cash on Delivery shipping (
                    {formatCurrency(FREE_SHIPPING_THRESHOLD)}+)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-[4px] bg-muted">
                  <div className="h-full w-full bg-accent transition-all duration-200" />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-secondary tabular-nums">
                  Add{' '}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(amountForFreeShipping)}
                  </span>{' '}
                  more for free Cash on Delivery shipping
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-[4px] bg-muted">
                  <div
                    className="h-full bg-accent transition-all duration-200"
                    style={{ width: `${shippingProgressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {warnings.length > 0 ? (
            <Alert variant="warning" title="Cart updated" className="mb-4">
              <ul className="list-disc space-y-1 pl-4 text-xs">
                {warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={clearCartSyncWarnings}
                className="mt-2 text-xs font-medium underline"
              >
                Dismiss
              </button>
            </Alert>
          ) : null}

          {actionError ? (
            <Alert variant="error" title="Cart update issue" className="mb-4">
              {actionError}
            </Alert>
          ) : null}

          {!hasHydrated ? (
            <div className="space-y-4" aria-label="Loading cart items">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" />}
              title="Your cart is empty"
              description="Browse products across our catalog to add items for Cash on Delivery."
              className="py-10"
              action={
                <Link
                  href="/products"
                  onClick={onClose}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
                >
                  <span>Browse Products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const itemKey = `${item.productId}::${item.variant}`;
                const atMin = item.quantity <= 1;
                const atMax = item.quantity >= item.stock;
                const lineSubtotal = item.price * item.quantity;

                return (
                  <li key={itemKey} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={onClose}
                      className="w-18 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        name={item.name}
                        sizes="72px"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.productId}`}
                            onClick={onClose}
                            className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground transition-colors duration-150 hover:text-accent"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-subtle-text">
                            {item.variant || 'Standard'}
                          </p>
                        </div>

                        <p className="shrink-0 text-[13px] font-semibold text-foreground tabular-nums">
                          {formatCurrency(lineSubtotal)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-border-strong bg-background">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecrease(item.productId, item.variant)
                            }
                            disabled={atMin}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center border-r border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span
                            aria-live="polite"
                            aria-label={`Quantity ${item.quantity}`}
                            className="inline-flex h-7 min-w-8 items-center justify-center px-1.5 text-xs font-medium text-foreground tabular-nums"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleIncrease(item.productId, item.variant)
                            }
                            disabled={atMax}
                            aria-label={`Increase quantity for ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center border-l border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemove(item.productId, item.variant)
                          }
                          aria-label={`Remove ${item.name} from cart`}
                          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#9B2226] transition-colors duration-150 hover:bg-[#FCEEEE]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {hasHydrated && items.length > 0 ? (
          <div className="space-y-3 border-t border-border bg-canvas px-5 py-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Subtotal</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs">
                <dt className="text-subtle-text">Cash on Delivery shipping</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-2 text-[15px] font-semibold text-foreground">
                <dt>Estimated Total</dt>
                <dd className="tabular-nums">{formatCurrency(estimatedTotal)}</dd>
              </div>
            </dl>

            <div className="space-y-2 pt-1">
              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={isProceeding}
                disabled={isAuthLoading || isProceeding}
                onClick={handleProceedToCheckout}
                className="w-full"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Link
                href="/cart"
                onClick={onClose}
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function MiniCartDrawer({ open, onClose }: MiniCartDrawerProps) {
  if (!open || typeof document === 'undefined') {
    return null;
  }

  return createPortal(<MiniCartDrawerContent onClose={onClose} />, document.body);
}
