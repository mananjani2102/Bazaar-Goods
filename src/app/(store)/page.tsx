import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Home,
  Package,
  Shirt,
  Smartphone,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { ProductGrid } from '@/components/store/ProductGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';
import { toCategorySlug } from '@/lib/slug';
import { getCachedHomeData } from '@/lib/storefront-cache';

export const metadata: Metadata = {
  title: {
    absolute: 'Bazaar Goods | Everyday Consumer Goods',
  },
  description:
    'Shop active products across electronics, home essentials, apparel, and accessories with transparent INR pricing and Cash on Delivery.',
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
  const key = categoryName.trim().toLowerCase();
  return DEPARTMENT_ICONS[key] ?? Package;
}

function formatDepartmentLabel(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => (/^[A-Z0-9&]{2,4}$/.test(word) ? word : word.toLowerCase()))
    .join(' ');
}

function formatHeroDepartmentHeadline(names: string[]): string {
  if (names.length === 0) {
    return 'Everyday consumer goods for home and daily use.';
  }

  const formatted = names.map(formatDepartmentLabel);
  if (formatted.length === 1) {
    return `Everyday ${formatted[0]} priced in INR.`;
  }
  if (formatted.length === 2) {
    return `Everyday ${formatted[0]} and ${formatted[1]}.`;
  }

  const head = formatted.slice(0, -1).join(', ');
  const tail = formatted[formatted.length - 1];
  return `Everyday ${head}, and ${tail}.`;
}

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
}

function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#151513] sm:text-[28px]">
          {title}
        </h2>
      </div>
      <Link
        href={href}
        className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#1B4332] transition-colors duration-150 hover:text-[#133124]"
      >
        <span>{linkLabel}</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

function HomePageSkeleton() {
  return (
    <div>
      <section className="border-b border-[#E6E3DB] bg-[#F3F1EC]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="space-y-4 lg:col-span-7">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-11 w-full max-w-xl" />
              <Skeleton className="h-11 w-4/5 max-w-lg" />
              <Skeleton className="h-5 w-full max-w-md" />
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Skeleton className="h-11 w-full sm:w-44" />
                <Skeleton className="h-11 w-36" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="space-y-3 rounded-lg border border-[#E6E3DB] bg-white p-5">
                <Skeleton className="h-4 w-36" />
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-40 w-full" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-8 w-44" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-80 w-full" />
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
  const heroHeadline = formatHeroDepartmentHeadline(categoryNames);
  const totalActiveItems = categories.reduce(
    (sum, category) => sum + category.count,
    0
  );

  const featuredProducts = featured.slice(0, 8);
  const latestProducts = newArrivals.slice(0, 4);

  const freeShippingLabel = formatCurrency(FREE_SHIPPING_THRESHOLD);
  const flatShippingLabel = formatCurrency(FLAT_SHIPPING_FEE);

  const storeStandards = [
    {
      title: 'Cash on Delivery',
      description: 'Pay only when your order arrives. No card data stored.',
    },
    {
      title: `Free Shipping at ${freeShippingLabel}`,
      description: `Flat ${flatShippingLabel} delivery fee on smaller orders across India.`,
    },
    {
      title: `${RETURN_WINDOW_DAYS}-Day Easy Returns`,
      description:
        'Track live status and request returns directly from My Orders.',
    },
  ];

  return (
    <div>
      <section className="border-b border-[#E6E3DB] bg-[#F3F1EC]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                  DIRECT CATALOG · INDIA
                </p>
                <h1 className="text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#151513] sm:text-4xl lg:text-[42px]">
                  {heroHeadline}
                </h1>
                <p className="max-w-xl text-base leading-6 text-[#55534C] tabular-nums">
                  Straightforward INR pricing across every department, with Cash
                  on Delivery and free shipping on orders {freeShippingLabel}+.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
                <Link
                  href="/products"
                  className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] active:bg-[#0D241A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:w-auto"
                >
                  <span>Shop all products</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex h-11 items-center justify-center rounded-md px-2 text-sm font-medium text-[#151513] underline-offset-4 transition-colors duration-150 hover:text-[#1B4332] hover:underline sm:h-auto sm:justify-start sm:px-0"
                >
                  Browse categories
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-[#E6E3DB] bg-white p-5">
                <div className="flex items-center justify-between gap-3 border-b border-[#E6E3DB] pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
                    Active departments
                  </p>
                  <p className="text-xs font-medium text-[#55534C] tabular-nums">
                    {totalActiveItems}{' '}
                    {totalActiveItems === 1 ? 'product' : 'products'}
                  </p>
                </div>

                {categories.length === 0 ? (
                  <p className="pt-4 text-sm text-[#55534C]">
                    Departments will appear here once active products are added.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E6E3DB] pt-1">
                    {categories.map((category) => (
                      <Link
                        key={category.name}
                        href={`/categories/${toCategorySlug(category.name)}`}
                        className="group -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors duration-150 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#151513] transition-colors duration-150 group-hover:text-[#1B4332]">
                            {category.name}
                          </p>
                          {category.subCategories.length > 0 ? (
                            <p className="mt-0.5 truncate text-xs text-[#55534C]">
                              {category.subCategories
                                .map((sub) => sub.name)
                                .join(', ')}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="text-xs font-medium text-[#55534C] tabular-nums">
                            {category.count}
                          </span>
                          <ArrowRight
                            className="h-4 w-4 text-[#55534C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <SectionHeader
          eyebrow="DEPARTMENTS"
          title="Shop by category"
          href="/categories"
          linkLabel="All categories"
        />

        {categories.length === 0 ? (
          <EmptyState
            title="No categories available"
            description="Product categories will appear here once active products are added to the catalog."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((category) => {
              const categorySlug = toCategorySlug(category.name);
              const DepartmentIcon = getDepartmentIcon(category.name);

              return (
                <article
                  key={category.name}
                  className="flex flex-col justify-between rounded-lg border border-[#E6E3DB] bg-white p-3.5 transition-colors duration-150 hover:border-[#1B4332]/40 sm:p-5"
                >
                  <Link
                    href={`/categories/${categorySlug}`}
                    className="group block space-y-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#FAF9F6] text-[#1B4332] transition-colors duration-150 group-hover:border-[#1B4332]/30 group-hover:bg-[#EAF3EE] sm:h-9 sm:w-9">
                        <DepartmentIcon
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      </span>
                      <ArrowRight
                        className="mt-1 h-4 w-4 shrink-0 text-[#55534C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#151513] transition-colors duration-150 group-hover:text-[#1B4332] sm:text-base">
                        {category.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#55534C] tabular-nums">
                        {category.count}{' '}
                        {category.count === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </Link>

                  {category.subCategories.length > 0 ? (
                    <div
                      className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[#E6E3DB] pt-3 sm:mt-4 sm:pt-3.5"
                      aria-label={`${category.name} subcategories`}
                    >
                      {category.subCategories.map((sub) => (
                        <Link
                          key={`${category.name}-${sub.name}`}
                          href={`/categories/${categorySlug}/${toCategorySlug(sub.name)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E6E3DB] bg-[#FAF9F6] px-2 py-1 text-xs font-medium text-[#151513] transition-colors duration-150 hover:border-[#1B4332]/40 hover:bg-[#EAF3EE] hover:text-[#1B4332]"
                        >
                          <span>{sub.name}</span>
                          <span className="text-[11px] text-[#55534C] tabular-nums">
                            {sub.count}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-t border-[#E6E3DB]">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeader
            eyebrow="FEATURED CATALOG"
            title="Popular picks"
            href="/products?sort=rating"
            linkLabel="View all"
          />

          {featuredProducts.length === 0 ? (
            <EmptyState
              title="No products available"
              description="Active products will appear here once added to the catalog."
            />
          ) : (
            <ProductGrid
              products={featuredProducts}
              columns={4}
              gapClassName="gap-5"
            />
          )}
        </div>
      </section>

      <section className="border-y border-[#E6E3DB] bg-[#F3F1EC]/60">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <SectionHeader
            eyebrow="NEW ARRIVALS"
            title="Recently added"
            href="/products?sort=newest"
            linkLabel="Browse newest"
          />

          {latestProducts.length === 0 ? (
            <EmptyState
              title="No new arrivals yet"
              description="Check back soon for newly listed products."
            />
          ) : (
            <ProductGrid
              products={latestProducts}
              columns={4}
              gapClassName="gap-5"
            />
          )}
        </div>
      </section>

      <section aria-label="Store standards">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-1 divide-y divide-[#E6E3DB] border-y border-[#E6E3DB] md:grid-cols-3 md:divide-x md:divide-y-0">
            {storeStandards.map((standard, index) => (
              <div
                key={standard.title}
                className="flex flex-col justify-between gap-2 py-5 md:px-6 md:py-5 md:first:pl-0 md:last:pr-0"
              >
                <dt className="flex items-baseline gap-2.5">
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-[#55534C] tabular-nums">
                    0{index + 1}
                  </span>
                  <span className="text-sm font-semibold text-[#151513] tabular-nums">
                    {standard.title}
                  </span>
                </dt>
                <dd className="text-sm leading-5 text-[#55534C] tabular-nums">
                  {standard.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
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
