import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Banknote,
  ChevronRight,
  RotateCcw,
  Star,
  Truck,
} from 'lucide-react';
import { BackButton } from '@/components/store/BackButton';
import { ProductDetailActions } from '@/components/store/ProductDetailActions';
import { ProductGallery } from '@/components/store/ProductGallery';
import { ProductReviewsSection } from '@/components/store/ProductReviewsSection';
import { RelatedProductsSection } from '@/components/store/RelatedProductsSection';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';
import { connectToDatabase } from '@/lib/mongodb';
import { toCategorySlug } from '@/lib/slug';
import { getCachedActiveProductById } from '@/lib/storefront-cache';
import { Product } from '@/models/Product';

export async function generateStaticParams(): Promise<Array<{ id: string }>> {
  if (!process.env.MONGODB_URI) {
    return [{ id: 'catalog-fallback' }];
  }

  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .select('_id')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    if (docs.length === 0) {
      return [{ id: 'catalog-fallback' }];
    }

    return docs.map((doc) => ({ id: String(doc._id) }));
  } catch {
    return [{ id: 'catalog-fallback' }];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  try {
    const product = await getCachedActiveProductById(id);
    if (!product) {
      return {
        title: 'Product Not Found',
        robots: { index: false, follow: false },
      };
    }

    const snippet = product.description.trim().slice(0, 140);
    return {
      title: `${product.name} - ${product.brand}`,
      description: `${product.brand} ${product.name}. ${snippet}`,
    };
  } catch {
    return {
      title: 'Product Details',
    };
  }
}

function getStockBadge(stock: number) {
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#F0C4C6] bg-[#FCEEEE] px-2.5 py-1 text-xs font-medium text-[#9B2226] tabular-nums">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[#9B2226]"
        />
        <span>Out of stock</span>
      </span>
    );
  }
  if (stock <= 5) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#EED8A8] bg-[#FDF6E8] px-2.5 py-1 text-xs font-medium text-[#8A5209] tabular-nums">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[#9A5B0C]"
        />
        <span>Only {stock} left</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C5E0D1] bg-[#ECF5F0] px-2.5 py-1 text-xs font-medium text-[#15573B] tabular-nums">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-[#1B4332]"
      />
      <span>In stock</span>
    </span>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex items-center gap-3 border-b border-[#EFECE6] pb-4">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Skeleton className="aspect-[4/3] w-full sm:aspect-square lg:aspect-[5/4]" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-9 w-4/5" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-10 w-36" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
          <div className="flex gap-2.5 pt-2">
            <Skeleton className="h-11 w-32" />
            <Skeleton className="h-11 flex-1" />
            <Skeleton className="h-11 w-11" />
          </div>
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </div>
  );
}

function ReviewsSectionSkeleton() {
  return (
    <section className="mt-16 border-t border-[#E6E3DB] pt-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    </section>
  );
}

function RelatedProductsSkeleton() {
  return (
    <section className="mt-16 border-t border-[#E6E3DB] pt-12">
      <div className="mb-6 space-y-2">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white pb-4"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2 px-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-20" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getCachedActiveProductById(id);

  if (!product) {
    notFound();
  }

  const categorySlug = toCategorySlug(product.category);
  const subCategorySlug = toCategorySlug(product.subCategory);
  const roundedStars = Math.round(product.rating);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#EFECE6] pb-4">
        <BackButton fallbackHref="/products" className="-ml-2.5 shrink-0" />

        <span
          aria-hidden="true"
          className="hidden h-4 w-px shrink-0 bg-[#E6E3DB] sm:block"
        />

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-[#55534C]"
        >
          <Link
            href="/products"
            className="transition-colors duration-150 hover:text-[#151513]"
          >
            Products
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[#78756C]"
            aria-hidden="true"
          />
          <Link
            href={`/categories/${categorySlug}`}
            className="transition-colors duration-150 hover:text-[#151513]"
          >
            {product.category}
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[#78756C]"
            aria-hidden="true"
          />
          <Link
            href={`/categories/${categorySlug}/${subCategorySlug}`}
            className="transition-colors duration-150 hover:text-[#151513]"
          >
            {product.subCategory}
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 text-[#78756C]"
            aria-hidden="true"
          />
          <span
            aria-current="page"
            className="truncate font-medium text-[#151513]"
          >
            {product.name}
          </span>
        </nav>
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <ProductGallery
            key={product.id}
            images={product.images}
            name={product.name}
            brand={product.brand}
            category={product.category}
          />
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#55534C]">
            {product.brand} · {product.category} / {product.subCategory}
          </p>

          <h1 className="mt-1.5 text-2xl font-semibold leading-[1.2] tracking-[-0.025em] text-[#151513] lg:text-[28px]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {product.numReviews > 0 ? (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-sm transition-colors duration-150 hover:text-[#1B4332]"
              >
                <span
                  className="inline-flex items-center gap-0.5"
                  aria-hidden="true"
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      className={
                        index < roundedStars
                          ? 'h-3.5 w-3.5 fill-[#9A5B0C] text-[#9A5B0C]'
                          : 'h-3.5 w-3.5 text-[#CFCBC0]'
                      }
                    />
                  ))}
                </span>
                <span className="font-semibold text-[#151513] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-xs text-[#55534C] tabular-nums">
                  ({product.numReviews}{' '}
                  {product.numReviews === 1 ? 'review' : 'reviews'})
                </span>
              </a>
            ) : (
              <a
                href="#reviews"
                className="text-xs font-medium text-[#55534C] underline-offset-4 transition-colors duration-150 hover:text-[#151513] hover:underline"
              >
                No reviews yet
              </a>
            )}

            {getStockBadge(product.stock)}
          </div>

          <div className="mt-5 border-b border-[#E6E3DB] pb-5">
            <p className="text-3xl font-semibold tracking-tight text-[#151513] tabular-nums">
              {formatCurrency(product.price)}
            </p>
            <p className="mt-1 text-xs text-[#55534C]">
              Inclusive of all taxes · Cash on Delivery
            </p>
          </div>

          <ProductDetailActions
            key={product.id}
            productId={product.id}
            productName={product.name}
            price={product.price}
            stock={product.stock}
            image={product.images[0] ?? ''}
            variants={product.variants}
          />

          <div className="mt-6 divide-y divide-[#EFECE6] rounded-lg border border-[#E6E3DB] bg-white">
            <div className="flex items-start gap-3 px-4 py-3.5">
              <Banknote
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-[#151513]">
                  Cash on Delivery
                </p>
                <p className="mt-0.5 text-xs leading-5 text-[#55534C]">
                  Pay at your doorstep when the order arrives
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 px-4 py-3.5">
              <Truck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-[#151513]">Shipping</p>
                <p className="mt-0.5 text-xs leading-5 text-[#55534C] tabular-nums">
                  Free shipping on orders{' '}
                  {formatCurrency(FREE_SHIPPING_THRESHOLD)}+;{' '}
                  {formatCurrency(FLAT_SHIPPING_FEE)} flat fee below
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 px-4 py-3.5">
              <RotateCcw
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-[#151513]">
                  {RETURN_WINDOW_DAYS}-Day Returns
                </p>
                <p className="mt-0.5 text-xs leading-5 text-[#55534C]">
                  Request returns within {RETURN_WINDOW_DAYS} days of delivery
                  from My Orders
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-[#E6E3DB] pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
              ABOUT THIS ITEM
            </h2>
            <p className="mt-2 whitespace-pre-line text-[15px] leading-[1.65] text-[#45433D]">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      <Suspense fallback={<ReviewsSectionSkeleton />}>
        <ProductReviewsSection productId={product.id} />
      </Suspense>

      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProductsSection
          productId={product.id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
