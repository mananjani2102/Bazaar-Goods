import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Home,
  Layers,
  Shirt,
  Smartphone,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { toCategorySlug } from '@/lib/slug';
import { getCachedCatalogFacets } from '@/lib/storefront-cache';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Browse product categories, subcategories, and brands with live item counts.',
};

const DEPARTMENT_ICONS: Record<string, LucideIcon> = {
  accessories: Watch,
  apparel: Shirt,
  clothing: Shirt,
  electronics: Smartphone,
  home: Home,
  'home & kitchen': Home,
  'home and kitchen': Home,
};

function getDepartmentIcon(categoryName: string): LucideIcon {
  return DEPARTMENT_ICONS[categoryName.trim().toLowerCase()] ?? Layers;
}

function CategoriesPageSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
      aria-label="Loading categories"
    >
      <div className="flex flex-col gap-4 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-5 w-40" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="rounded-lg border border-[#E6E3DB] bg-white p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-10 w-10 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-6 w-36" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              </div>
              <Skeleton className="h-4 w-20" />
            </div>

            <div className="mt-4 divide-y divide-[#EFECE6] border-t border-[#E6E3DB] pt-2">
              <div className="py-3">
                <Skeleton className="h-5 w-full" />
              </div>
              <div className="py-3">
                <Skeleton className="h-5 w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-lg border border-[#E6E3DB] bg-white p-6">
        <div className="space-y-2 border-b border-[#EFECE6] pb-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-24" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function CategoriesContent() {
  const facets = await getCachedCatalogFacets();
  const departmentCount = facets.categories.length;
  const totalActiveProducts = facets.categories.reduce(
    (sum, category) => sum + category.count,
    0
  );
  const brands = [...facets.brands].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-col gap-4 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            CATALOG DIRECTORY
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1.5 text-sm text-[#55534C] tabular-nums">
            {departmentCount}{' '}
            {departmentCount === 1 ? 'department' : 'departments'} ·{' '}
            {totalActiveProducts} active{' '}
            {totalActiveProducts === 1 ? 'product' : 'products'}
          </p>
        </div>

        <Link
          href="/products"
          className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 self-start rounded-md text-sm font-medium text-[#1B4332] transition-colors duration-150 hover:text-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0 sm:self-auto"
        >
          <span>Browse all products</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          />
        </Link>
      </header>

      {facets.categories.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No categories found"
            description="Categories will appear once active products are listed in the catalog."
            action={
              <Link
                href="/products"
                className="inline-flex h-11 items-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] sm:h-10"
              >
                Browse Products
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {facets.categories.map((category) => {
            const categorySlug = toCategorySlug(category.name);
            const DepartmentIcon = getDepartmentIcon(category.name);

            return (
              <section
                key={category.name}
                className="flex flex-col rounded-lg border border-[#E6E3DB] bg-white p-6 transition-colors duration-150 hover:border-[#CFCBC0]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] text-[#1B4332]"
                      aria-hidden="true"
                    >
                      <DepartmentIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-semibold tracking-[-0.015em] text-[#151513]">
                        <Link
                          href={`/categories/${categorySlug}`}
                          className="rounded-sm transition-colors duration-150 hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                        >
                          {category.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-xs text-[#55534C] tabular-nums">
                        {category.count}{' '}
                        {category.count === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/categories/${categorySlug}`}
                    className="group inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-md px-1 text-xs font-semibold text-[#1B4332] whitespace-nowrap transition-colors duration-150 hover:text-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0 sm:py-1"
                  >
                    <span>Browse all</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                {category.subCategories.length > 0 ? (
                  <ul
                    aria-label={`${category.name} subcategories`}
                    className="mt-4 divide-y divide-[#EFECE6] border-t border-[#E6E3DB] pt-2"
                  >
                    {category.subCategories.map((sub) => (
                      <li key={`${category.name}-${sub.name}`}>
                        <Link
                          href={`/categories/${categorySlug}/${toCategorySlug(sub.name)}`}
                          className="group -mx-2 flex min-h-[44px] items-center justify-between gap-3 rounded-md px-2 py-3 text-sm transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                        >
                          <span className="truncate font-medium text-[#151513] transition-colors duration-150 group-hover:text-[#1B4332]">
                            {sub.name}
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-xs text-[#55534C] tabular-nums">
                            <span>{sub.count}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#78756C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      )}

      {brands.length > 0 ? (
        <section
          aria-labelledby="shop-by-brand-heading"
          className="mt-10 rounded-lg border border-[#E6E3DB] bg-white p-6"
        >
          <div className="flex flex-col gap-2 border-b border-[#EFECE6] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                BRAND DIRECTORY
              </p>
              <h2
                id="shop-by-brand-heading"
                className="mt-1 text-xl font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Shop by brand
              </h2>
            </div>
            <p className="text-xs text-[#55534C] tabular-nums">
              {brands.length} {brands.length === 1 ? 'brand' : 'brands'} in
              active catalog
            </p>
          </div>

          <ul aria-label="Shop by brand" className="mt-4 flex flex-wrap gap-2">
            {brands.map((brand) => (
              <li key={brand}>
                <Link
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#E6E3DB] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#1B4332] hover:bg-[#EAF3EE] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0 sm:py-1.5 sm:text-xs"
                >
                  <span>{brand}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#78756C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoriesPageSkeleton />}>
      <CategoriesContent />
    </Suspense>
  );
}
