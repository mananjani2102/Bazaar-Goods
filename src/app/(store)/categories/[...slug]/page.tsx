import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { Pagination } from '@/components/store/Pagination';
import { ProductCard } from '@/components/store/ProductCard';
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
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      aria-label="Loading category products"
    >
      <Skeleton className="mb-5 h-4 w-56" />

      <div className="mb-6 rounded-lg border border-[#E6E3DB] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-4 w-44" />
          </div>
          <Skeleton className="h-9 w-36" />
        </div>
        <div className="mt-4 flex gap-2 border-t border-[#EFECE6] pt-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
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

  const isOutOfRangePage =
    productsResult.total > 0 && productsResult.items.length === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#55534C]"
      >
        <Link
          href="/"
          className="transition-colors duration-150 hover:text-[#151513]"
        >
          Home
        </Link>
        <ChevronRight
          className="h-3.5 w-3.5 text-[#78756C]"
          aria-hidden="true"
        />
        <Link
          href="/categories"
          className="transition-colors duration-150 hover:text-[#151513]"
        >
          Categories
        </Link>
        <ChevronRight
          className="h-3.5 w-3.5 text-[#78756C]"
          aria-hidden="true"
        />
        {subCategoryName ? (
          <>
            <Link
              href={`/categories/${categorySlug}`}
              className="transition-colors duration-150 hover:text-[#151513]"
            >
              {categoryFacet.name}
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 text-[#78756C]"
              aria-hidden="true"
            />
            <span aria-current="page" className="font-medium text-[#151513]">
              {subCategoryName}
            </span>
          </>
        ) : (
          <span aria-current="page" className="font-medium text-[#151513]">
            {categoryFacet.name}
          </span>
        )}
      </nav>

      <header className="mb-6 rounded-lg border border-[#E6E3DB] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {subCategoryName ? (
              <Link
                href={`/categories/${categorySlug}`}
                className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332] hover:underline"
              >
                {categoryFacet.name}
              </Link>
            ) : (
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                DEPARTMENT
              </p>
            )}
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-3xl">
              {subCategoryName ?? categoryFacet.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#55534C] tabular-nums">
              {productsResult.total}{' '}
              {productsResult.total === 1 ? 'product' : 'products'} in{' '}
              {subCategoryName
                ? `${categoryFacet.name} / ${subCategoryName}`
                : categoryFacet.name}
            </p>
          </div>

          <Link
            href={productsFilterHref}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-md border border-[#E6E3DB] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#151513] transition-colors duration-150 hover:border-[#1B4332] hover:bg-[#EAF3EE] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0 sm:h-9 sm:self-auto sm:py-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Advanced filters</span>
          </Link>
        </div>

        {categoryFacet.subCategories.length > 0 ? (
          <nav
            aria-label={`${categoryFacet.name} subcategories`}
            className="mt-4 flex flex-nowrap gap-2 overflow-x-auto border-t border-[#EFECE6] pt-4 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            <Link
              href={`/categories/${categorySlug}`}
              aria-current={!subCategoryName ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-[34px] sm:py-1.5',
                !subCategoryName
                  ? 'border-[#1B4332] bg-[#1B4332] text-white'
                  : 'border-[#E6E3DB] bg-white text-[#151513] hover:border-[#CFCBC0] hover:bg-[#F3F1EC]'
              )}
            >
              <span>All {categoryFacet.name}</span>
              <span
                className={cn(
                  'tabular-nums',
                  !subCategoryName ? 'text-white/85' : 'text-[#55534C]'
                )}
              >
                {categoryFacet.count}
              </span>
            </Link>

            {categoryFacet.subCategories.map((sub) => {
              const isActive = subCategoryName === sub.name;
              return (
                <Link
                  key={sub.name}
                  href={`/categories/${categorySlug}/${toCategorySlug(sub.name)}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-[34px] sm:py-1.5',
                    isActive
                      ? 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-[#E6E3DB] bg-white text-[#151513] hover:border-[#CFCBC0] hover:bg-[#F3F1EC]'
                  )}
                >
                  <span>{sub.name}</span>
                  <span
                    className={cn(
                      'tabular-nums',
                      isActive ? 'text-white/85' : 'text-[#55534C]'
                    )}
                  >
                    {sub.count}
                  </span>
                </Link>
              );
            })}
          </nav>
        ) : null}
      </header>

      {productsResult.items.length === 0 ? (
        <EmptyState
          title={
            isOutOfRangePage
              ? `No products on page ${productsResult.page}`
              : 'No products in this category'
          }
          description={
            isOutOfRangePage
              ? `There ${productsResult.totalPages === 1 ? 'is' : 'are'} only ${productsResult.totalPages} ${productsResult.totalPages === 1 ? 'page' : 'pages'} of matching products.`
              : 'There are currently no active products listed here.'
          }
          action={
            isOutOfRangePage ? (
              <Link
                href={basePath}
                className="inline-flex h-11 items-center rounded-md border border-[#E6E3DB] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] sm:h-9"
              >
                Go to page 1
              </Link>
            ) : subCategoryName ? (
              <Link
                href={`/categories/${categorySlug}`}
                className="inline-flex h-11 items-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] sm:h-9"
              >
                View all {categoryFacet.name}
              </Link>
            ) : (
              <Link
                href="/products"
                className="inline-flex h-11 items-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] sm:h-9"
              >
                Browse all products
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productsResult.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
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
