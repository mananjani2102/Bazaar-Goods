'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import { QuickAddToCartButton } from '@/components/store/QuickAddToCartButton';
import { ProductStockBadge } from '@/components/store/ProductStockBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/config';
import {
  getDefaultVariantLabel,
  hasSingleOrNoVariant,
} from '@/lib/product-variants';
import { useWishlistStore } from '@/lib/stores/wishlist.store';
import type { SerializedProduct } from '@/types';

interface BatchProductsResponse {
  success: boolean;
  data?: {
    items: SerializedProduct[];
  };
  message?: string;
}

function WishlistSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading wishlist">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-border p-4"
          >
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WishlistPageClient() {
  const productIds = useWishlistStore((state) => state.productIds);
  const hasHydrated = useWishlistStore((state) => state.hasHydrated);
  const removeItem = useWishlistStore((state) => state.removeItem);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);

  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [fetchState, setFetchState] = React.useState<{
    products: SerializedProduct[];
    loadedKey: string | null;
    errorMessage: string | null;
  }>({
    products: [],
    loadedKey: null,
    errorMessage: null,
  });

  const idsQuery = React.useMemo(() => productIds.join(','), [productIds]);
  const requestKey = `${idsQuery}::${reloadNonce}`;

  React.useEffect(() => {
    if (!hasHydrated || productIds.length === 0) {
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
        setFetchState({
          products: items,
          loadedKey: requestKey,
          errorMessage: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setFetchState((prev) => ({
          products: prev.products,
          loadedKey: requestKey,
          errorMessage:
            error instanceof Error
              ? error.message
              : 'Unable to load saved wishlist products.',
        }));
      });

    return () => {
      controller.abort();
    };
  }, [hasHydrated, idsQuery, productIds.length, requestKey]);

  const isLoading =
    hasHydrated && productIds.length > 0 && fetchState.loadedKey !== requestKey;
  const errorMessage =
    hasHydrated && productIds.length > 0 && fetchState.loadedKey === requestKey
      ? fetchState.errorMessage
      : null;

  const savedIdSet = React.useMemo(() => new Set(productIds), [productIds]);
  const visibleProducts = React.useMemo(
    () => fetchState.products.filter((product) => savedIdSet.has(product.id)),
    [fetchState.products, savedIdSet]
  );

  if (
    !hasHydrated ||
    (productIds.length > 0 && isLoading && visibleProducts.length === 0)
  ) {
    return <WishlistSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Wishlist
          </h1>
          <p className="text-sm text-secondary">
            {visibleProducts.length === 0
              ? 'Save products while browsing to revisit or add to cart later.'
              : `${visibleProducts.length} saved ${visibleProducts.length === 1 ? 'product' : 'products'}.`}
          </p>
        </div>

        {productIds.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearWishlist}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear wishlist</span>
          </Button>
        ) : null}
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Unable to load wishlist">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{errorMessage}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadNonce((prev) => prev + 1)}
            >
              Try again
            </Button>
          </div>
        </Alert>
      ) : null}

      {!errorMessage && visibleProducts.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-5 w-5" />}
          title={
            productIds.length > 0
              ? 'Saved items are no longer available'
              : 'Your wishlist is empty'
          }
          description={
            productIds.length > 0
              ? 'Previously saved products are no longer active in the catalog.'
              : 'Select the heart icon on any product card or detail page to save items here.'
          }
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => {
            const productHref = `/products/${product.id}`;
            const quickAddEligible = hasSingleOrNoVariant(product.variants);
            const defaultVariant = getDefaultVariantLabel(product.variants);

            return (
              <article
                key={product.id}
                className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background transition-colors duration-150 hover:border-border-strong"
              >
                <Link
                  href={productHref}
                  className="block p-3 pb-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <ProductImage
                    src={product.images[0]}
                    images={product.images}
                    alt={product.name}
                    name={product.name}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="space-y-1.5">
                    <p className="truncate text-xs font-medium text-secondary">
                      {product.brand} / {product.subCategory}
                    </p>
                    <h2 className="text-sm font-semibold leading-5 text-foreground">
                      <Link
                        href={productHref}
                        className="line-clamp-2 transition-colors duration-150 hover:text-accent"
                      >
                        {product.name}
                      </Link>
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold text-foreground">
                        {formatCurrency(product.price)}
                      </span>
                      <ProductStockBadge stock={product.stock} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {quickAddEligible ? (
                        <QuickAddToCartButton
                          productId={product.id}
                          name={product.name}
                          price={product.price}
                          image={product.images[0] ?? ''}
                          variant={defaultVariant}
                          stock={product.stock}
                          className="flex-1"
                        />
                      ) : (
                        <Link
                          href={productHref}
                          className="inline-flex h-8 flex-1 items-center justify-center rounded-md bg-accent px-3 text-xs font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
                        >
                          Select options
                        </Link>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => removeItem(product.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
