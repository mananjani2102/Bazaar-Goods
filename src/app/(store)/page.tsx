import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FolderTree } from 'lucide-react';
import { ProductGrid } from '@/components/store/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { toCategorySlug } from '@/lib/slug';
import { getCachedHomeData } from '@/lib/storefront-cache';

export const metadata: Metadata = {
  title: {
    absolute: 'Bazaar Goods | Everyday Consumer Goods',
  },
  description:
    'Shop active products across electronics, home, apparel, and accessories with Cash on Delivery.',
};

function formatCategorySummary(names: string[]): string {
  if (names.length === 0) {
    return 'everyday consumer goods';
  }
  if (names.length === 1) {
    return names[0];
  }
  if (names.length === 2) {
    return `${names[0]} and ${names[1]}`;
  }
  const head = names.slice(0, -1).join(', ');
  const tail = names[names.length - 1];
  return `${head}, and ${tail}`;
}

function HomePageSkeleton() {
  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full max-w-lg" />
            <Skeleton className="h-5 w-full max-w-md" />
            <Skeleton className="h-11 w-40" />
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-5">
          <Skeleton className="h-7 w-32" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <Skeleton className="h-7 w-44" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function StoreHomeContent() {
  const { featured, newArrivals, categories } = await getCachedHomeData(8);
  const categoryNames = categories.map((category) => category.name);
  const categorySummary = formatCategorySummary(categoryNames);

  const featuredProducts = featured.slice(0, 8);
  const latestProducts = newArrivals.slice(0, 4);

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Bazaar Goods
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Everyday goods across {categorySummary}.
            </h1>
            <p className="text-base leading-6 text-secondary">
              Browse active inventory with transparent pricing, real stock
              counts, and Cash on Delivery across India.
            </p>
            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Categories
              </h2>
              <p className="mt-1 text-sm text-secondary">
                Explore active products grouped by department.
              </p>
            </div>
            <Link
              href="/categories"
              className="text-sm font-medium text-accent transition-colors duration-150 hover:underline"
            >
              All categories
            </Link>
          </div>

          {categories.length === 0 ? (
            <EmptyState
              title="No categories available"
              description="Product categories will appear here once active products are added to the catalog."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  href={`/categories/${toCategorySlug(category.name)}`}
                  className="group flex flex-col justify-between rounded-lg border border-border bg-background p-5 transition-colors duration-150 hover:border-border-strong hover:bg-surface"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-foreground transition-colors duration-150 group-hover:text-accent">
                        {category.name}
                      </h3>
                      <p className="text-xs text-secondary">
                        {category.count}{' '}
                        {category.count === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                    <FolderTree
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                  </div>

                  {category.subCategories.length > 0 ? (
                    <p className="mt-4 truncate text-xs text-secondary">
                      {category.subCategories
                        .map((sub) => sub.name)
                        .join(', ')}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Featured Products
              </h2>
              <p className="mt-1 text-sm text-secondary">
                Top-rated active items across our catalog.
              </p>
            </div>
            <Link
              href="/products?sort=rating"
              className="text-sm font-medium text-accent transition-colors duration-150 hover:underline"
            >
              View all
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <EmptyState
              title="No products available"
              description="Active products will appear here once added to the catalog."
            />
          ) : (
            <ProductGrid products={featuredProducts} columns={4} />
          )}
        </section>

        <section className="space-y-5 border-t border-border pt-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-secondary">
                Most recently added items in stock and ready to order.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-medium text-accent transition-colors duration-150 hover:underline"
            >
              Browse newest
            </Link>
          </div>

          {latestProducts.length === 0 ? (
            <EmptyState
              title="No new arrivals yet"
              description="Check back soon for newly listed products."
            />
          ) : (
            <ProductGrid products={latestProducts} columns={4} />
          )}
        </section>
      </div>
    </div>
  );
}

export default function StoreHomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <StoreHomeContent />
    </Suspense>
  );
}
