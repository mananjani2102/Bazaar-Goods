import Link from 'next/link';
import { Star } from 'lucide-react';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatCurrency } from '@/lib/config';
import {
  getDefaultVariantLabel,
  hasSingleOrNoVariant,
} from '@/lib/product-variants';
import type { SerializedProduct } from '@/types';
import { QuickAddToCartButton } from './QuickAddToCartButton';
import { WishlistButton } from './WishlistButton';

export interface ProductCardProps {
  product: SerializedProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const productHref = `/products/${product.id}`;
  const quickAddEligible = hasSingleOrNoVariant(product.variants);
  const defaultVariant = getDefaultVariantLabel(product.variants);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const hasScarcityBadge = isOutOfStock || isLowStock;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E3DB] bg-white transition-all duration-150 ease-[var(--ease-ui)] hover:border-[#C7C2B6] hover:shadow-[0_6px_20px_rgba(21,21,19,0.06)]">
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
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
          />
        </Link>

        {isOutOfStock ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded border border-[#F0C4C6] bg-[#FCEEEE]/95 px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#9B2226] tabular-nums">
            Out of stock
          </span>
        ) : isLowStock ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center rounded border border-[#EED8A8] bg-[#FDF6E8]/95 px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#8A5209] tabular-nums">
            Only {product.stock} left
          </span>
        ) : null}

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-[#78756C]">
          {product.brand} · {product.subCategory}
        </p>

        <h3 className="mt-1 min-h-[2.6rem] text-[15px] font-semibold leading-snug text-[#151513] transition-colors duration-150 group-hover:text-[#1B4332]">
          <Link
            href={productHref}
            className="line-clamp-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            {product.name}
          </Link>
        </h3>

        {product.numReviews > 0 ? (
          <div className="mt-2 flex h-5 items-center gap-1.5 text-xs">
            <Star
              className="h-[13px] w-[13px] shrink-0 fill-[#9A5B0C] text-[#9A5B0C]"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#151513] tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[#55534C] tabular-nums">
              ({product.numReviews})
            </span>
          </div>
        ) : (
          <div className="mt-2 h-5" aria-hidden="true" />
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EDE6] pt-3">
          <span className="shrink-0 text-base font-semibold text-[#151513] tabular-nums">
            {formatCurrency(product.price)}
          </span>

          {quickAddEligible && !isOutOfStock ? (
            <QuickAddToCartButton
              tone="card"
              productId={product.id}
              name={product.name}
              price={product.price}
              image={product.images[0] ?? ''}
              variant={defaultVariant}
              stock={product.stock}
            />
          ) : (
            <Link
              href={productHref}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] px-3 text-xs font-medium text-[#151513] whitespace-nowrap transition-colors duration-150 ease-[var(--ease-ui)] group-hover:border-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white hover:border-[#133124] hover:bg-[#133124] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-8"
            >
              {isOutOfStock ? 'View details' : 'Select options'}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
