'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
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
      className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
      aria-label="Loading shopping cart"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div>
          <Skeleton className="h-72 w-full" />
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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="text-sm text-secondary">
            {totalItems === 0
              ? 'No items currently in your cart.'
              : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} in your cart.`}
          </p>
        </div>

        {items.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearCart}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear cart</span>
          </Button>
        ) : null}
      </div>

      {warnings.length > 0 ? (
        <Alert variant="warning" title="Cart updated">
          <ul className="list-disc space-y-1 pl-4">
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
        <Alert variant="error" title="Cart update issue">
          {actionError}
        </Alert>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your cart is empty"
          description="Browse active products across our catalog and add items to review your Cash on Delivery order."
          action={
            <Link
              href="/products"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
            >
              <span>Browse Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
          <section aria-label="Cart items" className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const itemKey = `${item.productId}::${item.variant}`;
              const atMin = item.quantity <= 1;
              const atMax = item.quantity >= item.stock;
              const itemSubtotal = item.price * item.quantity;

              return (
                <article
                  key={itemKey}
                  className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-start"
                >
                  <Link
                    href={`/products/${item.productId}`}
                    className="w-24 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      name={item.name}
                      sizes="96px"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <h2 className="text-base font-semibold text-foreground">
                          <Link
                            href={`/products/${item.productId}`}
                            className="transition-colors duration-150 hover:text-accent"
                          >
                            {item.name}
                          </Link>
                        </h2>
                        <p className="text-xs text-secondary">
                          Variant: {item.variant || 'Standard'}
                        </p>
                        <p className="text-sm font-medium text-foreground">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-secondary">Subtotal</p>
                        <p className="text-base font-semibold text-foreground tabular-nums">
                          {formatCurrency(itemSubtotal)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                      <div className="space-y-1">
                        <div className="inline-flex items-center rounded-md border border-border-strong bg-background">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecrease(item.productId, item.variant)
                            }
                            disabled={atMin}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center border-r border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span
                            aria-live="polite"
                            aria-label={`Quantity ${item.quantity}`}
                            className="inline-flex h-8 min-w-10 items-center justify-center px-2 text-sm font-medium text-foreground tabular-nums"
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
                            className="inline-flex h-8 w-8 items-center justify-center border-l border-border text-foreground transition-colors duration-150 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-xs text-secondary">
                          {atMax
                            ? `Maximum stock reached (${item.stock} available)`
                            : `${item.stock} available in stock`}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${item.name} from cart`}
                        onClick={() =>
                          handleRemove(item.productId, item.variant)
                        }
                        className="text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <aside aria-label="Order summary">
            <Card surface="subtle">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-secondary">
                      Subtotal ({totalItems}{' '}
                      {totalItems === 1 ? 'item' : 'items'})
                    </dt>
                    <dd className="font-medium text-foreground tabular-nums">
                      {formatCurrency(subtotal)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-secondary">Shipping fee</dt>
                    <dd className="font-medium text-foreground tabular-nums">
                      {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-border pt-3 text-base font-semibold text-foreground">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatCurrency(total)}</dd>
                  </div>
                </dl>

                <p className="rounded-md border border-border bg-background px-3 py-2 text-xs text-secondary">
                  {shippingFee === 0
                    ? `Your order qualifies for free Cash on Delivery shipping (orders of ${formatCurrency(FREE_SHIPPING_THRESHOLD)} or more).`
                    : `Add ${formatCurrency(amountForFreeShipping)} more for free shipping. Payment is Cash on Delivery.`}
                </p>
              </CardContent>

              <CardFooter className="flex-col items-stretch gap-2.5">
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
                  href="/products"
                  className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted"
                >
                  Continue Shopping
                </Link>
              </CardFooter>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
