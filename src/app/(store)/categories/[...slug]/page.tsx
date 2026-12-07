import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Pagination } from '@/components/store/Pagination';
import { ProductGrid } from '@/components/store/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { matchCategorySlug, toCategorySlug } from '@/lib/slug';
import {
  getCachedCatalogFacets,
  getCachedProductList,
} from '@/lib/storefront-cache';

type RawSearchParams = Record<string, string | string[] | undefined>;

async function resolveCategoryParams(slugSegments: string[]) {
  if (slugSegments.length === 0 || slugSegments.length > 2) {
    return null;
  }

  const facets = await getCachedCatalogFacets();
  const categoryNames = facets.categories.map((item) => item.name);
  const matchedCategoryName = matchCategorySlug(slugSegments[0], categoryNames);

  if (!matchedCategoryName) {
    return null;
  }

  const categoryFacet = facets.categories.find(
    (item) => item.name === matchedCategoryName
  );
  if (!categoryFacet) {
    return null;
  }

  if (slugSegments.length === 1) {
    return {
      categoryFacet,
      subCategoryName: null as string | null,
    };
  }

  const subNames = categoryFacet.subCategories.map((sub) => sub.name);
  const matchedSubName = matchCategorySlug(slugSegments[1], subNames);
  if (!matchedSubName) {
    return null;
  }

  return {
    categoryFacet,
    subCategoryName: matchedSubName,
  };
}

function parsePageParam(raw: RawSearchParams): number {
  const value = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  if (!value) return 1;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveCategoryParams(slug);

  if (!resolved) {
    return {
      title: 'Category Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title = resolved.subCategoryName
    ? `${resolved.subCategoryName} in ${resolved.categoryFacet.name}`
    : resolved.categoryFacet.name;

  return {
    title,
    description: `Browse active ${title} products at Bazaar Goods.`,
  };
}

function CategoryPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-48" />
      <div className="space-y-2 border-b border-border pb-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-border p-3"
          >
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function CategorySlugContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const [{ slug }, rawSearchParams] = await Promise.all([params, searchParams]);
  const resolved = await resolveCategoryParams(slug);

  if (!resolved) {
    notFound();
  }

  const { categoryFacet, subCategoryName } = resolved;
  const categorySlug = toCategorySlug(categoryFacet.name);
  const page = parsePageParam(rawSearchParams);

  const productsResult = await getCachedProductList({
    category: categoryFacet.name,
    subCategory: subCategoryName ?? undefined,
    page,
    limit: 12,
  });

  const basePath = subCategoryName
    ? `/categories/${categorySlug}/${toCategorySlug(subCategoryName)}`
    : `/categories/${categorySlug}`;

  const productsFilterHref = subCategoryName
    ? `/products?category=${encodeURIComponent(categoryFacet.name)}&subCategory=${encodeURIComponent(subCategoryName)}`
    : `/products?category=${encodeURIComponent(categoryFacet.name)}`;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-secondary">
        <Link
          href="/"
          className="transition-colors duration-150 hover:text-foreground"
        >
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href="/categories"
          className="transition-colors duration-150 hover:text-foreground"
        >
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        {subCategoryName ? (
          <>
            <Link
              href={`/categories/${categorySlug}`}
              className="transition-colors duration-150 hover:text-foreground"
            >
              {categoryFacet.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-foreground">
              {subCategoryName}
            </span>
          </>
        ) : (
          <span className="font-medium text-foreground">
            {categoryFacet.name}
          </span>
        )}
      </nav>

      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {subCategoryName ?? categoryFacet.name}
          </h1>
          <p className="mt-1 text-sm text-secondary">
            {productsResult.total}{' '}
            {productsResult.total === 1 ? 'product' : 'products'} in{' '}
            {subCategoryName
              ? `${categoryFacet.name} / ${subCategoryName}`
              : categoryFacet.name}
          </p>
        </div>

        <Link
          href={productsFilterHref}
          className="inline-flex h-9 items-center self-start rounded-md border border-border-strong bg-background px-3.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface sm:self-auto"
        >
          Filter by brand or price
        </Link>
      </div>

      {categoryFacet.subCategories.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/categories/${categorySlug}`}
            className={cn(
              'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150',
              !subCategoryName
                ? 'border-accent bg-accent-subtle text-accent'
                : 'border-border-strong bg-background text-foreground hover:bg-surface'
            )}
          >
            All {categoryFacet.name} ({categoryFacet.count})
          </Link>
          {categoryFacet.subCategories.map((sub) => {
            const isActive = subCategoryName === sub.name;
            return (
              <Link
                key={sub.name}
                href={`/categories/${categorySlug}/${toCategorySlug(sub.name)}`}
                className={cn(
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                  isActive
                    ? 'border-accent bg-accent-subtle text-accent'
                    : 'border-border-strong bg-background text-foreground hover:bg-surface'
                )}
              >
                {sub.name} ({sub.count})
              </Link>
            );
          })}
        </div>
      ) : null}

      {productsResult.items.length === 0 ? (
        <EmptyState
          title="No products in this category"
          description="There are currently no active products listed here."
          action={
            <Link
              href="/products"
              className="inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
            >
              Browse All Products
            </Link>
          }
        />
      ) : (
        <>
          <ProductGrid products={productsResult.items} columns={4} />
          <Pagination
            page={productsResult.page}
            totalPages={productsResult.totalPages}
            basePath={basePath}
          />
        </>
      )}
    </div>
  );
}

export default function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <CategorySlugContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
