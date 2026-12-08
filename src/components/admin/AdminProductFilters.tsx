'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Search, X } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

export const ADMIN_PRODUCT_FEEDBACK_EVENT = 'admin-product-feedback';

export interface AdminProductFeedbackDetail {
  success: boolean;
  message: string;
}

export function emitAdminProductFeedback(
  detail: AdminProductFeedbackDetail
): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(
    new CustomEvent<AdminProductFeedbackDetail>(ADMIN_PRODUCT_FEEDBACK_EVENT, {
      detail,
    })
  );
}

export interface AdminProductFiltersProps {
  categories: string[];
  currentSearch: string;
  currentCategory: string;
}

function buildAdminProductsHref(searchValue?: string, categoryValue?: string): string {
  const params = new URLSearchParams();
  const trimmedSearch = searchValue?.trim();
  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }
  const trimmedCategory = categoryValue?.trim();
  if (trimmedCategory) {
    params.set('category', trimmedCategory);
  }
  const qs = params.toString();
  return qs ? `/admin/products?${qs}` : '/admin/products';
}

export function AdminProductFilters({
  categories,
  currentSearch,
  currentCategory,
}: AdminProductFiltersProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = React.useState(currentSearch);
  const [feedback, setFeedback] =
    React.useState<AdminProductFeedbackDetail | null>(null);

  React.useEffect(() => {
    function handleFeedback(event: Event) {
      const customEvent = event as CustomEvent<AdminProductFeedbackDetail>;
      if (customEvent.detail?.message) {
        setFeedback(customEvent.detail);
      }
    }

    window.addEventListener(ADMIN_PRODUCT_FEEDBACK_EVENT, handleFeedback);
    return () => {
      window.removeEventListener(ADMIN_PRODUCT_FEEDBACK_EVENT, handleFeedback);
    };
  }, []);

  const categoryOptions = React.useMemo(() => {
    if (
      currentCategory &&
      !categories.some(
        (cat) => cat.toLowerCase() === currentCategory.toLowerCase()
      )
    ) {
      return [currentCategory, ...categories];
    }
    return categories;
  }, [categories, currentCategory]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    router.push(buildAdminProductsHref(searchValue, currentCategory));
  }

  function handleCategoryChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setFeedback(null);
    router.push(buildAdminProductsHref(searchValue, event.target.value));
  }

  function handleClearFilters() {
    setSearchValue('');
    setFeedback(null);
    router.push('/admin/products');
  }

  const hasActiveFilters =
    currentSearch.trim().length > 0 ||
    currentCategory.trim().length > 0 ||
    searchValue.trim().length > 0;

  return (
    <div className="space-y-3">
      {feedback ? (
        <Alert
          variant={feedback.success ? 'success' : 'error'}
          title={feedback.success ? 'Catalog updated' : 'Action failed'}
          className="items-center justify-between"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="rounded px-2 py-0.5 text-xs font-medium underline hover:opacity-80"
            >
              Dismiss
            </button>
          </div>
        </Alert>
      ) : null}

      <div className="rounded-md border border-[#D5D9DF] bg-background p-3.5">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Filter admin products"
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <label htmlFor="admin-product-search" className="sr-only">
              Search products
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary"
              aria-hidden="true"
            />
            <input
              id="admin-product-search"
              name="search"
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search by product name, brand, category, or description"
              className="block h-9 w-full rounded border border-border-strong bg-background pl-8 pr-3 text-[13px] text-foreground placeholder:text-subtle-text transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-44 flex-1 sm:flex-none">
              <label htmlFor="admin-product-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="admin-product-category"
                name="category"
                value={currentCategory}
                onChange={handleCategoryChange}
                className="block h-9 w-full appearance-none rounded border border-border-strong bg-background py-1.5 pl-3 pr-8 text-[13px] text-foreground transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                <option value="">All categories</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary"
                aria-hidden="true"
              />
            </div>

            <Button type="submit" variant="primary" size="sm" className="h-9">
              Search
            </Button>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="h-9"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
