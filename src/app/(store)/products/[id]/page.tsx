import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ShieldCheck, Star, Truck } from 'lucide-react';
import { BackButton } from '@/components/store/BackButton';
import { ProductDetailActions } from '@/components/store/ProductDetailActions';
import { ProductGallery } from '@/components/store/ProductGallery';
import { ProductReviewsSection } from '@/components/store/ProductReviewsSection';
import { RelatedProductsSection } from '@/components/store/RelatedProductsSection';
import { Badge } from '@/components/ui/Badge';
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
      <Badge variant="danger" size="md">
        Out of stock
      </Badge>
    );
  }
  if (stock <= 5) {
    return (
      <Badge variant="warning" size="md">
        Only {stock} left
      </Badge>
    );
  }
  return (
    <Badge variant="success" size="md">
      In stock
    </Badge>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

function ReviewsSectionSkeleton() {
  return (
    <section className="space-y-4 border-t border-border pt-10">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </section>
  );
}

function RelatedProductsSkeleton() {
  return (
    <section className="space-y-4 border-t border-border pt-10">
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-border p-3"
          >
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-5 w-20" />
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

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-4">
        <BackButton fallbackHref="/products" />

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-secondary"
        >
          <Link
            href="/products"
            className="transition-colors duration-150 hover:text-foreground"
          >
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/categories/${categorySlug}`}
            className="transition-colors duration-150 hover:text-foreground"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/categories/${categorySlug}/${subCategorySlug}`}
            className="transition-colors duration-150 hover:text-foreground"
          >
            {product.subCategory}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">
            {product.name}
          </span>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-6">
          <div className="space-y-2 border-b border-border pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              {product.brand}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="text-2xl font-semibold text-foreground">
                {formatCurrency(product.price)}
              </span>
              {getStockBadge(product.stock)}
            </div>

            <div className="flex items-center gap-2 pt-1 text-sm text-secondary">
              {product.numReviews > 0 ? (
                <>
                  <Star
                    className="h-4 w-4 fill-current text-accent"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-foreground">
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
          </div>

          <p className="text-sm leading-6 text-foreground">
            {product.description}
          </p>

          <ProductDetailActions
            key={product.id}
            productId={product.id}
            productName={product.name}
            price={product.price}
            stock={product.stock}
            image={product.images[0] ?? ''}
            variants={product.variants}
          />

          <div className="space-y-2.5 rounded-lg border border-border bg-surface p-4 text-xs text-secondary">
            <div className="flex items-start gap-2.5">
              <Truck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-foreground">
                  Cash on Delivery shipping
                </p>
                <p className="mt-0.5">
                  Free shipping on orders of{' '}
                  {formatCurrency(FREE_SHIPPING_THRESHOLD)} or more. Otherwise,{' '}
                  {formatCurrency(FLAT_SHIPPING_FEE)} flat shipping fee applies.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-border pt-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-foreground">
                  {RETURN_WINDOW_DAYS}-day return window
                </p>
                <p className="mt-0.5">
                  Return requests can be submitted from your order page within{' '}
                  {RETURN_WINDOW_DAYS} days of delivery.
                </p>
              </div>
            </div>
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
