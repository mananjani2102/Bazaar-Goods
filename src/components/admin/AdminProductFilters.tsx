'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, RotateCcw, Search } from 'lucide-react';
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

export function AdminProductFeedbackBanner() {
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = React.useState(pathname);
  const [feedback, setFeedback] =
    React.useState<AdminProductFeedbackDetail | null>(null);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (feedback !== null) {
      setFeedback(null);
    }
  }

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

  if (!feedback) {
    return null;
  }

  return (
    <div className="mb-4">
      <Alert
        variant={feedback.success ? 'success' : 'error'}
        title={feedback.success ? 'Catalog updated' : 'Action failed'}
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
    </div>
  );
}

export interface AdminProductFiltersProps {
  categories: string[];
  currentSearch: string;
  currentCategory: string;
}

function buildAdminProductsHref(
  searchValue?: string,
  categoryValue?: string
): string {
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
  const searchInputId = React.useId();
  const categorySelectId = React.useId();
  const [searchValue, setSearchValue] = React.useState(currentSearch);
  const [categoryValue, setCategoryValue] = React.useState(currentCategory);
  const [prevSearch, setPrevSearch] = React.useState(currentSearch);
  const [prevCategory, setPrevCategory] = React.useState(currentCategory);

  if (currentSearch !== prevSearch) {
    setPrevSearch(currentSearch);
    setSearchValue(currentSearch);
  }

  if (currentCategory !== prevCategory) {
    setPrevCategory(currentCategory);
    setCategoryValue(currentCategory);
  }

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

  function handleFilterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildAdminProductsHref(searchValue, categoryValue));
  }

  function handleCategoryChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextCategory = event.target.value;
    setCategoryValue(nextCategory);
    router.push(buildAdminProductsHref(searchValue, nextCategory));
  }

  function handleResetFilters() {
    setSearchValue('');
    setCategoryValue('');
    router.push('/admin/products');
  }

  const hasActiveFilters =
    currentSearch.trim().length > 0 ||
    currentCategory.trim().length > 0 ||
    searchValue.trim().length > 0 ||
    categoryValue.trim().length > 0;

  return (
    <form
      onSubmit={handleFilterSubmit}
      role="search"
      aria-label="Filter admin products"
      className="flex flex-col items-stretch gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <label htmlFor={searchInputId} className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={searchInputId}
          name="search"
          type="text"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Search by product name, brand, category, or description..."
          className="block h-9 w-full rounded-md border border-slate-300 bg-white pl-8.5 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15"
        />
      </div>

      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <div className="relative sm:w-48">
          <label htmlFor={categorySelectId} className="sr-only">
            Filter by category
          </label>
          <select
            id={categorySelectId}
            name="category"
            value={categoryValue}
            onChange={handleCategoryChange}
            className="block h-9 w-full appearance-none rounded-md border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-[13px] text-slate-900 transition-colors duration-150 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15"
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="h-9 flex-1 bg-[#0F172A] text-white hover:bg-slate-800 sm:flex-none"
          >
            Apply
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
            className="h-9 flex-1 border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 sm:flex-none"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
