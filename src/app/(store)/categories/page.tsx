import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FolderTree } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { toCategorySlug } from '@/lib/slug';
import { getCachedCatalogFacets } from '@/lib/storefront-cache';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Browse product categories and subcategories with live item counts.',
};

function CategoriesGridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 md:grid-cols-2"
      aria-label="Loading categories"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-lg border border-border bg-background p-6"
        >
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <div className="grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function CategoriesGrid() {
  const facets = await getCachedCatalogFacets();

  if (facets.categories.length === 0) {
    return (
      <EmptyState
        title="No categories found"
        description="Categories will appear once active products are listed in the catalog."
        action={
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
          >
            Browse Products
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {facets.categories.map((category) => {
        const categorySlug = toCategorySlug(category.name);
        return (
          <section
            key={category.name}
            className="flex flex-col justify-between rounded-lg border border-border bg-background p-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-foreground">
                    <Link
                      href={`/categories/${categorySlug}`}
                      className="transition-colors duration-150 hover:text-accent"
                    >
                      {category.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-secondary">
                    {category.count}{' '}
                    {category.count === 1 ? 'product' : 'products'}
                  </p>
                </div>
                <FolderTree
                  className="h-5 w-5 shrink-0 text-secondary"
                  aria-hidden="true"
                />
              </div>

              {category.subCategories.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                    Subcategories
                  </p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {category.subCategories.map((sub) => (
                      <li key={`${category.name}-${sub.name}`}>
                        <Link
                          href={`/categories/${categorySlug}/${toCategorySlug(sub.name)}`}
                          className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground transition-colors duration-150 hover:border-border-strong hover:bg-muted"
                        >
                          <span className="truncate font-medium">
                            {sub.name}
                          </span>
                          <span className="ml-2 shrink-0 text-xs text-secondary">
                            {sub.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <Link
                href={`/categories/${categorySlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:underline"
              >
                <span>Browse {category.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2 border-b border-border pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Categories
        </h1>
        <p className="max-w-2xl text-sm text-secondary">
          Select a category or subcategory to view matching active products.
        </p>
      </div>

      <Suspense fallback={<CategoriesGridSkeleton />}>
        <CategoriesGrid />
      </Suspense>
    </div>
  );
}
