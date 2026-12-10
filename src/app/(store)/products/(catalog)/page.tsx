import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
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
    <div className="space-y-5">
      <div className="flex flex-col gap-2 border-b border-[#E6E3DB] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="rounded-lg border border-[#E6E3DB] bg-white p-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Skeleton className="h-11 flex-1 sm:h-9" />
          <Skeleton className="h-11 w-full sm:h-9 sm:w-56" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white pb-4"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2.5 px-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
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
    result.items.length === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount =
    result.items.length === 0
      ? 0
      : Math.min(result.page * result.limit, result.total);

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

  const firstPageParams = new URLSearchParams();
  for (const [key, value] of Object.entries(paginationSearchParams)) {
    if (value) firstPageParams.set(key, value);
  }
  const firstPageHref = firstPageParams.toString()
    ? `/products?${firstPageParams.toString()}`
    : '/products';

  const hasFilters = Boolean(
    query.search ||
      query.category ||
      query.subCategory ||
      query.brand ||
      query.minPrice !== undefined ||
      query.maxPrice !== undefined
  );

  const isOutOfRangePage = result.total > 0 && result.items.length === 0;
  const pageHeading = query.subCategory ?? query.category ?? 'Products';

  return (
    <div className="space-y-5">
      <div className="space-y-1.5 border-b border-[#E6E3DB] pb-4">
        {query.category || query.subCategory ? (
          <nav
            aria-label="Catalog breadcrumb"
            className="flex flex-wrap items-center gap-1 text-xs text-[#55534C]"
          >
            <Link
              href="/products"
              className="transition-colors duration-150 hover:text-[#151513]"
            >
              Products
            </Link>
            {query.category ? (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                {query.subCategory ? (
                  <Link
                    href={`/products?category=${encodeURIComponent(query.category)}`}
                    className="transition-colors duration-150 hover:text-[#151513]"
                  >
                    {query.category}
                  </Link>
                ) : (
                  <span className="font-medium text-[#151513]">
                    {query.category}
                  </span>
                )}
              </>
            ) : null}
            {query.subCategory ? (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-medium text-[#151513]">
                  {query.subCategory}
                </span>
              </>
            ) : null}
          </nav>
        ) : null}

        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-[#151513]">
            {pageHeading}
          </h1>
          <p className="shrink-0 text-sm text-[#55534C] tabular-nums">
            {result.total === 0
              ? '0 products found'
              : isOutOfRangePage
                ? `${result.total} ${result.total === 1 ? 'product' : 'products'} across ${result.totalPages} ${result.totalPages === 1 ? 'page' : 'pages'}`
                : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'product' : 'products'}`}
          </p>
        </div>
      </div>

      <ProductFilterControls
        resolvedCategory={query.category}
        resolvedSubCategory={query.subCategory}
      />

      {result.items.length === 0 ? (
        <EmptyState
          title={
            isOutOfRangePage
              ? `No products on page ${result.page}`
              : 'No products match your filters'
          }
          description={
            isOutOfRangePage
              ? `There ${result.totalPages === 1 ? 'is' : 'are'} only ${result.totalPages} ${result.totalPages === 1 ? 'page' : 'pages'} of matching products.`
              : hasFilters
                ? 'No active products matched your current search or filter selection.'
                : 'No active products are currently available in the catalog.'
          }
          action={
            isOutOfRangePage ? (
              <Link
                href={firstPageHref}
                className="inline-flex h-11 items-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] sm:h-9"
              >
                Go to page 1
              </Link>
            ) : hasFilters ? (
              <Link
                href="/products"
                className="inline-flex h-11 items-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] sm:h-9"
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
