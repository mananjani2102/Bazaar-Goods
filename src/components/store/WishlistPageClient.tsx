'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { openMiniCartDrawer } from '@/components/cart/CartBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCartActions } from '@/lib/cart-sync';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/config';
import {
  getDefaultVariantLabel,
  hasSingleOrNoVariant,
} from '@/lib/product-variants';
import { useCartStore } from '@/lib/stores/cart.store';
import { useWishlistStore } from '@/lib/stores/wishlist.store';
import type { SerializedProduct } from '@/types';

interface BatchProductsResponse {
  success: boolean;
  data?: {
    items: SerializedProduct[];
  };
  message?: string;
}

interface ActionBannerState {
  type: 'success' | 'warning' | 'error';
  message: string;
}

function WishlistSkeleton() {
  return (
    <div aria-label="Loading wishlist">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <div className="flex items-baseline gap-2.5">
            <Skeleton className="h-8 w-32 sm:h-9" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="flex flex-1 flex-col p-4">
              <Skeleton className="h-3 w-28" />
              <div className="mt-2 space-y-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <Skeleton className="mt-3 h-5 w-20" />
            </div>
            <div className="mt-auto border-t border-[#EFECE6] p-4 pt-3">
              <Skeleton className="h-11 w-full sm:h-9" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WishlistPageClient() {
  const productIds = useWishlistStore((state) => state.productIds);
  const wishlistHasHydrated = useWishlistStore((state) => state.hasHydrated);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);
  const cartHasHydrated = useCartStore((state) => state.hasHydrated);
  const { addItem } = useCartActions();

  const hasHydrated = wishlistHasHydrated && cartHasHydrated;

  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [clearDialogOpen, setClearDialogOpen] = React.useState(false);
  const [movingIds, setMovingIds] = React.useState<Record<string, boolean>>({});
  const [actionBanner, setActionBanner] =
    React.useState<ActionBannerState | null>(null);
  const [fetchState, setFetchState] = React.useState<{
    products: SerializedProduct[];
    hasLoaded: boolean;
    errorMessage: string | null;
  }>({
    products: [],
    hasLoaded: false,
    errorMessage: null,
  });

  // Tracks IDs verified against the latest batch call so local removals do not refetch.
  const fetchedBatchRef = React.useRef<{
    nonce: number;
    checkedIdSet: Set<string>;
  }>({
    nonce: -1,
    checkedIdSet: new Set(),
  });

  const requestedIds = React.useMemo(
    () => productIds.slice(0, 100),
    [productIds]
  );
  const idsQuery = React.useMemo(() => requestedIds.join(','), [requestedIds]);

  React.useEffect(() => {
    if (!hasHydrated || requestedIds.length === 0) {
      return;
    }

    const alreadyVerified =
      fetchedBatchRef.current.nonce === reloadNonce &&
      requestedIds.every((id) => fetchedBatchRef.current.checkedIdSet.has(id));

    if (alreadyVerified) {
      return;
    }

    const controller = new AbortController();

    void fetch(`/api/products/batch?ids=${encodeURIComponent(idsQuery)}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as BatchProductsResponse;
        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(
            payload.message ?? 'Unable to load saved wishlist products.'
          );
        }
        return payload.data.items;
      })
      .then((items) => {
        if (controller.signal.aborted) {
          return;
        }

        fetchedBatchRef.current = {
          nonce: reloadNonce,
          checkedIdSet: new Set(requestedIds),
        };

        setFetchState({
          products: items,
          hasLoaded: true,
          errorMessage: null,
        });

        const activeIdSet = new Set(items.map((item) => item.id));
        const inactiveIds = requestedIds.filter((id) => !activeIdSet.has(id));
        if (inactiveIds.length > 0) {
          const inactiveSet = new Set(inactiveIds);
          useWishlistStore.setState((state) => ({
            productIds: state.productIds.filter((id) => !inactiveSet.has(id)),
          }));
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setFetchState((prev) => ({
          products: prev.products,
          hasLoaded: true,
          errorMessage:
            error instanceof Error
              ? error.message
              : 'Unable to load saved wishlist products.',
        }));
      });

    return () => {
      controller.abort();
    };
  }, [hasHydrated, idsQuery, reloadNonce, requestedIds]);

  const savedIdSet = React.useMemo(() => new Set(productIds), [productIds]);
  const visibleProducts = React.useMemo(
    () => fetchState.products.filter((product) => savedIdSet.has(product.id)),
    [fetchState.products, savedIdSet]
  );

  const isInitialLoading =
    hasHydrated && requestedIds.length > 0 && !fetchState.hasLoaded;
  const errorMessage =
    hasHydrated && requestedIds.length > 0 ? fetchState.errorMessage : null;

  function handleRetry() {
    setActionBanner(null);
    fetchedBatchRef.current = {
      nonce: -1,
      checkedIdSet: new Set(),
    };
    setFetchState((prev) => ({
      products: prev.products,
      hasLoaded: false,
      errorMessage: null,
    }));
    setReloadNonce((prev) => prev + 1);
  }

  function handleConfirmClear() {
    clearWishlist();
    setClearDialogOpen(false);
    setActionBanner(null);
  }

  async function handleMoveToCart(product: SerializedProduct) {
    if (product.stock <= 0 || movingIds[product.id]) {
      return;
    }

    const defaultVariant = getDefaultVariantLabel(product.variants);
    setActionBanner(null);
    setMovingIds((prev) => ({ ...prev, [product.id]: true }));

    try {
      const outcome = await addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? '',
        variant: defaultVariant,
        quantity: 1,
        stock: product.stock,
      });

      if (!outcome.ok) {
        setActionBanner({
          type: 'error',
          message:
            outcome.errorMessage ??
            `Unable to move "${product.name}" to your cart right now.`,
        });
        return;
      }

      if (outcome.alreadyAtMax) {
        setActionBanner({
          type: 'warning',
          message: `Maximum available stock (${product.stock}) for "${product.name}" is already in your cart.`,
        });
        return;
      }

      const inCartAfterSync = useCartStore
        .getState()
        .items.some(
          (entry) =>
            entry.productId === product.id &&
            entry.variant.trim() === defaultVariant.trim()
        );

      if (!inCartAfterSync) {
        setActionBanner({
          type: 'warning',
          message:
            outcome.warnings[0] ??
            `"${product.name}" is no longer available to add to your cart.`,
        });
        handleRetry();
        return;
      }

      removeItem(product.id);
      setActionBanner({
        type: 'success',
        message:
          outcome.warnings[0] ?? `Moved "${product.name}" to your cart.`,
      });
    } finally {
      setMovingIds((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    }
  }

  if (!hasHydrated || isInitialLoading) {
    return <WishlistSkeleton />;
  }

  return (
    <div>
      <header className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            SAVED ITEMS
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-[30px]">
              Wishlist
            </h1>
            {!errorMessage ? (
              <span className="text-sm font-normal text-[#55534C] tabular-nums">
                {visibleProducts.length} saved
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          {!errorMessage && visibleProducts.length > 0 ? (
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[#55534C] transition-colors duration-150 hover:bg-[#FCEEEE] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-9"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear wishlist</span>
            </button>
          ) : null}

          <Link
            href="/products"
            className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-1 text-sm font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-9"
          >
            <span>Continue shopping</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              aria-hidden="true"
            />
          </Link>
        </div>
      </header>

      {actionBanner ? (
        <div
          role={actionBanner.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={cn(
            'mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-3 text-sm',
            actionBanner.type === 'success'
              ? 'border-[#C5E0D1] bg-[#ECF5F0] text-[#15573B]'
              : actionBanner.type === 'warning'
                ? 'border-[#EED8A8] bg-[#FDF6E8] text-[#8A5209]'
                : 'border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]'
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {actionBanner.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            <span className="font-medium">{actionBanner.message}</span>
          </div>

          <div className="flex shrink-0 items-center gap-3 text-xs">
            {actionBanner.type !== 'error' ? (
              <>
                <button
                  type="button"
                  onClick={openMiniCartDrawer}
                  className="font-semibold underline underline-offset-2 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                >
                  Open mini-cart
                </button>
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                >
                  <span>View cart</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setActionBanner(null)}
              aria-label="Dismiss notification"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-150 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <Alert variant="error" title="Unable to load wishlist" className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{errorMessage}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
            >
              Try again
            </Button>
          </div>
        </Alert>
      ) : null}

      {!errorMessage && visibleProducts.length === 0 ? (
        <EmptyState
          surface="white"
          iconSurface="subtle"
          className="mt-6 py-14 sm:py-16"
          icon={<Heart className="h-5 w-5" />}
          title="No saved items yet"
          description="Select the heart icon on any product while browsing to save items here for later."
          action={
            <Link
              href="/products"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
            >
              <span>Browse products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : !errorMessage ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => {
            const productHref = `/products/${product.id}`;
            const hasNoSelectableVariants = hasSingleOrNoVariant(
              product.variants
            );
            const isOutOfStock = product.stock <= 0;
            const isLowStock = product.stock > 0 && product.stock <= 5;
            const hasScarcityBadge = isOutOfStock || isLowStock;
            const isMoving = Boolean(movingIds[product.id]);

            return (
              <article
                key={product.id}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E3DB] bg-white transition-all duration-150 ease-[var(--ease-ui)] hover:border-[#C7C2B6]"
              >
                <div className="relative aspect-[4/3] overflow-hidden border-b border-[#F0EDE6] bg-[#F3F1EC]">
                  <Link
                    href={productHref}
                    className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332]"
                  >
                    <ProductImage
                      src={product.images[0]}
                      images={product.images}
                      alt={product.name}
                      name={product.name}
                      brand={product.brand}
                      category={product.category}
                      aspectClassName="aspect-[4/3]"
                      bordered={false}
                      reserveTopRight
                      reserveTopLeft={hasScarcityBadge}
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    />
                  </Link>

                  {isOutOfStock ? (
                    <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded border border-[#E6E3DB] bg-white/95 px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#9B2226] shadow-[0_1px_2px_rgba(21,21,19,0.08)] tabular-nums">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#9B2226]" />
                      <span>Out of stock</span>
                    </span>
                  ) : isLowStock ? (
                    <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded border border-[#E6E3DB] bg-white/95 px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#8A5209] shadow-[0_1px_2px_rgba(21,21,19,0.08)] tabular-nums">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#9A5B0C]" />
                      <span>Only {product.stock} left</span>
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute right-2.5 top-2.5 z-10 inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E6E3DB] bg-white/95 text-[#55534C] shadow-[0_1px_2px_rgba(21,21,19,0.08)] transition-colors duration-150 hover:border-[#9B2226] hover:bg-[#FCEEEE] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-8 sm:w-8"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-[#78766E]">
                    {product.brand} · {product.subCategory}
                  </p>

                  <h2 className="mt-1 min-h-[2.6rem] text-[15px] font-semibold leading-snug text-[#151513]">
                    <Link
                      href={productHref}
                      className="line-clamp-2 rounded-sm transition-colors duration-150 hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                    >
                      {product.name}
                    </Link>
                  </h2>

                  <p className="mt-2 text-base font-semibold text-[#151513] tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                </div>

                <div className="mt-auto border-t border-[#EFECE6] p-4 pt-3">
                  {isOutOfStock ? (
                    <button
                      type="button"
                      disabled
                      aria-label={`${product.name} is out of stock`}
                      className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] px-4 text-sm font-medium text-[#55534C] opacity-75 sm:h-9"
                    >
                      Out of stock
                    </button>
                  ) : !hasNoSelectableVariants ? (
                    <Link
                      href={productHref}
                      className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] active:bg-[#0D241A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9"
                    >
                      Select options
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={isMoving}
                      onClick={() => handleMoveToCart(product)}
                      aria-label={`Move ${product.name} to cart`}
                      className="h-11 w-full bg-[#1B4332] px-4 text-sm font-medium text-white hover:bg-[#133124] active:bg-[#0D241A] sm:h-9"
                    >
                      {!isMoving ? (
                        <ShoppingBag
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{isMoving ? 'Moving...' : 'Move to Cart'}</span>
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      <ConfirmDialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        onConfirm={handleConfirmClear}
        title="Clear wishlist?"
        description="Remove all saved items from your wishlist. You can save products again anytime while browsing."
        confirmLabel="Clear wishlist"
        cancelLabel="Keep items"
        variant="danger"
      />
    </div>
  );
}
