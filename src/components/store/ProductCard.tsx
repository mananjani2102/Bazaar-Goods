import Link from 'next/link';
import { Star } from 'lucide-react';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatCurrency } from '@/lib/config';
import {
  getDefaultVariantLabel,
  hasSingleOrNoVariant,
} from '@/lib/product-variants';
import type { SerializedProduct } from '@/types';
import { ProductStockBadge } from './ProductStockBadge';
import { QuickAddToCartButton } from './QuickAddToCartButton';
import { WishlistButton } from './WishlistButton';

export interface ProductCardProps {
  product: SerializedProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const productHref = `/products/${product.id}`;
  const quickAddEligible = hasSingleOrNoVariant(product.variants);
  const defaultVariant = getDefaultVariantLabel(product.variants);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background transition-colors duration-150 hover:border-border-strong">
      <div className="relative p-3 pb-0">
        <Link
          href={productHref}
          className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ProductImage
            src={product.images[0]}
            images={product.images}
            alt={product.name}
            name={product.name}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
          />
        </Link>
        <div className="absolute right-5 top-5 z-10">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <p className="truncate text-xs font-medium text-secondary">
            {product.brand} / {product.subCategory}
          </p>
          <h3 className="text-sm font-semibold leading-5 text-foreground">
            <Link
              href={productHref}
              className="line-clamp-2 transition-colors duration-150 hover:text-accent"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-semibold text-foreground">
              {formatCurrency(product.price)}
            </span>
            <ProductStockBadge stock={product.stock} size="sm" />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-secondary">
            {product.numReviews > 0 ? (
              <>
                <Star
                  className="h-3.5 w-3.5 fill-current text-accent"
                  aria-hidden="true"
                />
                <span className="font-medium text-foreground">
                  {product.rating.toFixed(1)}
                </span>
                <span>
                  ({product.numReviews}{' '}
                  {product.numReviews === 1 ? 'review' : 'reviews'})
                </span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </div>

          <div className="pt-1">
            {quickAddEligible ? (
              <QuickAddToCartButton
                productId={product.id}
                name={product.name}
                price={product.price}
                image={product.images[0] ?? ''}
                variant={defaultVariant}
                stock={product.stock}
                className="w-full"
              />
            ) : (
              <Link
                href={productHref}
                className="inline-flex h-8 w-full items-center justify-center rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                Select options
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
