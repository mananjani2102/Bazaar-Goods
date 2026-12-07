import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Pagination } from '@/components/store/Pagination';
import { ProductFilterControls } from '@/components/store/ProductFilterControls';
import { ProductGrid } from '@/components/store/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { matchCategorySlug } from '@/lib/slug';
import {
  getCachedCatalogFacets,
  getCachedProductList,
} from '@/lib/storefront-cache';
import {
  PRODUCT_SORT_VALUES,
  productQuerySchema,
  type ProductQueryInput,
  type ProductSortOption,
} from '@/lib/validations/query';

export const metadata: Metadata = {
  title: 'Products',
  description:
    'Browse active products with server-side filtering by search, category, brand, price range, and sort order.',
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function readSingleParam(
  raw: RawSearchParams,
  key: string
): string | undefined {
  const value = raw[key];
  if (Array.isArray(value)) {
    return value[0]?.trim() || undefined;
  }
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
}

function parseNonNegativeNumber(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }
  return parsed;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
}

function parseSortOption(raw: string | undefined): ProductSortOption {
  if (raw && (PRODUCT_SORT_VALUES as readonly string[]).includes(raw)) {
    return raw as ProductSortOption;
  }
  return 'newest';
}

function normalizeProductSearchParams(raw: RawSearchParams): ProductQueryInput {
  const candidate = {
    search: readSingleParam(raw, 'search'),
    category: readSingleParam(raw, 'category'),
    subCategory: readSingleParam(raw, 'subCategory'),
    brand: readSingleParam(raw, 'brand'),
    minPrice: parseNonNegativeNumber(readSingleParam(raw, 'minPrice')),
    maxPrice: parseNonNegativeNumber(readSingleParam(raw, 'maxPrice')),
    sort: parseSortOption(readSingleParam(raw, 'sort')),
    page: parsePositiveInt(readSingleParam(raw, 'page'), 1),
    limit: 12,
  };

  const parsed = productQuerySchema.safeParse(candidate);
  if (parsed.success) {
    return parsed.data;
  }

  return {
    sort: 'newest',
    page: 1,
    limit: 12,
  };
}

function ProductsResultsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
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

async function ProductsResults({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const rawParams = await searchParams;
  const query = normalizeProductSearchParams(rawParams);

  if (query.category || query.subCategory) {
    const facets = await getCachedCatalogFacets();
    if (query.category && facets.categories.length > 0) {
      const matchedCat = matchCategorySlug(
        query.category,
        facets.categories.map((c) => c.name)
      );
      if (matchedCat) {
        query.category = matchedCat;
      }
    }
    if (query.subCategory && facets.categories.length > 0) {
      const targetCat = facets.categories.find(
        (c) => c.name.toLowerCase() === (query.category ?? '').toLowerCase()
      );
      const subPool = targetCat
        ? targetCat.subCategories.map((s) => s.name)
        : facets.categories.flatMap((c) => c.subCategories.map((s) => s.name));
      const matchedSub = matchCategorySlug(query.subCategory, subPool);
      if (matchedSub) {
        query.subCategory = matchedSub;
      }
    }
  }

  const result = await getCachedProductList(query);

  const startCount =
    result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount = Math.min(result.page * result.limit, result.total);

  const paginationSearchParams: Record<string, string | undefined> = {
    search: query.search,
    category: query.category,
    subCategory: query.subCategory,
    brand: query.brand,
    minPrice:
      query.minPrice !== undefined ? String(query.minPrice) : undefined,
    maxPrice:
      query.maxPrice !== undefined ? String(query.maxPrice) : undefined,
    sort: query.sort !== 'newest' ? query.sort : undefined,
  };

  const hasFilters = Boolean(
    query.search ||
      query.category ||
      query.subCategory ||
      query.brand ||
      query.minPrice !== undefined ||
      query.maxPrice !== undefined
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Products
          </h1>
          <p className="mt-1 text-sm text-secondary">
            {result.total === 0
              ? '0 products found'
              : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'product' : 'products'}`}
          </p>
        </div>
      </div>

      <ProductFilterControls />

      {result.items.length === 0 ? (
        <EmptyState
          title="No products match your filters"
          description={
            hasFilters
              ? 'No active products matched your current search or filter selection.'
              : 'No active products are currently available in the catalog.'
          }
          action={
            hasFilters ? (
              <Link
                href="/products"
                className="inline-flex h-9 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                Clear all filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <ProductGrid products={result.items} columns={3} />
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            basePath="/products"
            searchParams={paginationSearchParams}
          />
        </>
      )}
    </div>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<ProductsResultsSkeleton />}>
      <ProductsResults searchParams={searchParams} />
    </Suspense>
  );
}
