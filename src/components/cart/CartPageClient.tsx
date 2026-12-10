'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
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

function CartPageSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      aria-label="Loading shopping cart"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E3DB] pb-5">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-48 sm:h-9" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white lg:col-span-8">
          <div className="border-b border-[#E6E3DB] bg-[#FAF9F6] px-5 py-3.5">
            <Skeleton className="h-4 w-64" />
            <Skeleton className="mt-2.5 h-1 w-full" />
          </div>
          <div className="divide-y divide-[#EFECE6]">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
                <Skeleton className="h-[88px] w-[88px] shrink-0 rounded-md" />
                <div className="flex-1 space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-48 sm:w-64" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                    <Skeleton className="h-5 w-20" />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-11 w-32 lg:h-8 lg:w-28" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E6E3DB] bg-white p-6 lg:col-span-4">
          <Skeleton className="h-5 w-32" />
          <div className="mt-4 space-y-3 border-t border-[#EFECE6] pt-4">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-14" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="flex justify-between border-t border-[#EFECE6] pt-4">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
          <Skeleton className="mt-6 h-11 w-full" />
          <Skeleton className="mt-3 h-10 w-full" />
        </div>
      </div>
    </div>
  );
}

export function CartPageClient() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const warnings = useCartSyncWarnings();
  const {
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    waitForPendingSync,
    isAuthenticated,
    isAuthLoading,
  } = useCartActions();

  const [isProceeding, setIsProceeding] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  if (!hasHydrated) {
    return <CartPageSkeleton />;
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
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

  async function handleClearCart() {
    setActionError(null);
    const result = await clearCart();
    if (!result.ok && result.errorMessage) {
      setActionError(result.errorMessage);
    }
  }

  async function handleProceedToCheckout() {
    setActionError(null);

    if (!isAuthenticated) {
      router.push('/login?callbackUrl=/checkout');
      return;
    }

    setIsProceeding(true);
    try {
      await waitForPendingSync();
      router.push('/checkout');
    } catch {
      setActionError('Unable to prepare checkout right now. Please try again.');
      setIsProceeding(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E3DB] pb-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            SHOPPING BAG
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-[30px]">
              Your Cart
            </h1>
            <span className="text-sm font-normal text-[#55534C] tabular-nums">
              ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </span>
          </div>
        </div>

        {items.length > 0 ? (
          <button
            type="button"
            onClick={handleClearCart}
            disabled={isProceeding}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[#55534C] transition-colors duration-150 hover:bg-[#FCEEEE] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear cart</span>
          </button>
        ) : null}
      </header>

      {warnings.length > 0 ? (
        <Alert variant="warning" title="Cart updated" className="mt-6">
          <ul className="list-disc space-y-1 pl-4">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={clearCartSyncWarnings}
            className="mt-2 text-xs font-medium underline underline-offset-2"
          >
            Dismiss
          </button>
        </Alert>
      ) : null}

      {actionError ? (
        <Alert variant="error" title="Cart update issue" className="mt-6">
          {actionError}
        </Alert>
      ) : null}

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            surface="white"
            iconSurface="subtle"
            className="py-14 sm:py-16"
            icon={<ShoppingBag className="h-5 w-5" />}
            title="Your cart is empty"
            description="Browse active products in the catalog and add items to review your Cash on Delivery order."
            action={
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                <span>Browse products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <section
            aria-label="Cart items"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white lg:col-span-8"
          >
            <div className="border-b border-[#E6E3DB] bg-[#FAF9F6] px-5 py-3.5">
              {qualifiesForFreeShipping ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#15573B] sm:text-[13px]">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#1B4332]"
                      aria-hidden="true"
                    />
                    <span>Your order qualifies for free shipping</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Free shipping progress"
                    aria-valuemin={0}
                    aria-valuemax={FREE_SHIPPING_THRESHOLD}
                    aria-valuenow={FREE_SHIPPING_THRESHOLD}
                    className="h-1 w-full overflow-hidden rounded-[4px] bg-[#E6E3DB]"
                  >
                    <div className="h-full w-full bg-[#1B4332] transition-[width] duration-200 ease-[var(--ease-ui)]" />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#151513] tabular-nums sm:text-[13px]">
                    Add{' '}
                    <span className="font-semibold">
                      {formatCurrency(amountForFreeShipping)}
                    </span>{' '}
                    more to qualify for free shipping
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Free shipping progress"
                    aria-valuemin={0}
                    aria-valuemax={FREE_SHIPPING_THRESHOLD}
                    aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}
                    className="h-1 w-full overflow-hidden rounded-[4px] bg-[#E6E3DB]"
                  >
                    <div
                      className="h-full bg-[#1B4332] transition-[width] duration-200 ease-[var(--ease-ui)]"
                      style={{ width: `${shippingProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <ul className="divide-y divide-[#EFECE6]">
              {items.map((item) => {
                const itemKey = `${item.productId}::${item.variant}`;
                const safeStock = Math.max(0, Math.floor(item.stock));
                const atMin = item.quantity <= 1;
                const atMax = item.quantity >= safeStock;
                const itemSubtotal = item.price * item.quantity;

                return (
                  <li key={itemKey} className="p-4 sm:p-5">
                    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-3 sm:gap-x-5 sm:gap-y-3.5">
                      <Link
                        href={`/products/${item.productId}`}
                        className="group block h-[88px] w-[88px] shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:row-span-2"
                      >
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          name={item.name}
                          sizes="88px"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-col justify-between gap-2 sm:flex-row sm:items-start sm:gap-4">
                        <div className="min-w-0 space-y-1.5">
                          <h2 className="text-sm font-semibold leading-snug text-[#151513] sm:text-[15px]">
                            <Link
                              href={`/products/${item.productId}`}
                              className="transition-colors duration-150 hover:text-[#1B4332]"
                            >
                              {item.name}
                            </Link>
                          </h2>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="inline-flex items-center rounded-[4px] border border-[#E6E3DB] bg-[#FAF9F6] px-2 py-0.5 text-xs font-medium text-[#55534C]">
                              {item.variant || 'Standard'}
                            </span>
                            <span className="text-xs text-[#55534C] tabular-nums sm:text-[13px]">
                              {formatCurrency(item.price)} each
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 sm:text-right">
                          <p className="text-base font-semibold text-[#151513] tabular-nums">
                            {formatCurrency(itemSubtotal)}
                          </p>
                        </div>
                      </div>

                      <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-3 sm:col-span-1 sm:col-start-2 sm:border-t-0 sm:pt-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <div
                            role="group"
                            aria-label={`Quantity controls for ${item.name}`}
                            className="inline-flex items-center overflow-hidden rounded-md border border-[#CFCBC0] bg-white"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleDecrease(item.productId, item.variant)
                              }
                              disabled={atMin}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="inline-flex h-11 w-11 items-center justify-center border-r border-[#E6E3DB] text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] disabled:cursor-not-allowed disabled:opacity-40 lg:h-8 lg:w-8"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              aria-live="polite"
                              aria-label={`Quantity ${item.quantity}`}
                              className="inline-flex h-11 min-w-10 items-center justify-center px-2 text-sm font-medium text-[#151513] tabular-nums lg:h-8 lg:min-w-9"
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
                              className="inline-flex h-11 w-11 items-center justify-center border-l border-[#E6E3DB] text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] disabled:cursor-not-allowed disabled:opacity-40 lg:h-8 lg:w-8"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          {atMax ? (
                            <span className="text-xs font-medium text-[#8A5209] tabular-nums">
                              Max available: {safeStock}
                            </span>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemove(item.productId, item.variant)
                          }
                          aria-label={`Remove ${item.name} from cart`}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#55534C] transition-colors duration-150 hover:bg-[#FCEEEE] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:min-h-8 lg:px-2"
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
          </section>

          <aside
            aria-label="Order summary"
            className="rounded-lg border border-[#E6E3DB] bg-white p-6 lg:sticky lg:top-24 lg:col-span-4"
          >
            <h2 className="border-b border-[#EFECE6] pb-4 text-base font-semibold tracking-[-0.015em] text-[#151513]">
              Order summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#55534C]">Subtotal</dt>
                <dd className="font-medium text-[#151513] tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#55534C]">Shipping</dt>
                <dd
                  className={
                    shippingFee === 0
                      ? 'font-medium text-[#15573B] tabular-nums'
                      : 'font-medium text-[#151513] tabular-nums'
                  }
                >
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#55534C]">Payment method</dt>
                <dd className="font-medium text-[#151513]">Cash on Delivery</dd>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#EFECE6] pt-4">
                <dt className="text-base font-semibold text-[#151513]">Total</dt>
                <dd className="text-lg font-semibold text-[#151513] tabular-nums">
                  {formatCurrency(total)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={isProceeding}
                disabled={isAuthLoading || isProceeding}
                onClick={handleProceedToCheckout}
                className="h-11 w-full bg-[#1B4332] font-medium text-white hover:bg-[#133124]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              {!isAuthLoading && !isAuthenticated ? (
                <p className="text-center text-xs leading-relaxed text-[#55534C]">
                  Sign in on the next step to save your cart and complete your
                  Cash on Delivery order.
                </p>
              ) : null}

              <Link
                href="/products"
                className="inline-flex h-11 w-full items-center justify-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:h-10"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
