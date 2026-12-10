'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/config';
import { toCategorySlug } from '@/lib/slug';
import type { ProductSortOption } from '@/lib/validations/query';

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const INITIAL_VISIBLE_BRANDS = 6;

export interface CategoryTreeItem {
  name: string;
  count: number;
  subCategories: Array<{
    name: string;
    count: number;
  }>;
}

export interface ProductSidebarFiltersProps {
  categories: CategoryTreeItem[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
}

function buildUpdatedProductsUrl(
  currentParams: URLSearchParams,
  updates: Record<string, string | null>
): string {
  const next = new URLSearchParams(currentParams.toString());

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value.trim() === '') {
      next.delete(key);
    } else {
      next.set(key, value.trim());
    }
  }

  next.delete('page');
  const qs = next.toString();
  return qs ? `/products?${qs}` : '/products';
}

function matchesFacetName(paramValue: string, candidateName: string): boolean {
  const normalizedParam = paramValue.trim().toLowerCase();
  if (!normalizedParam) return false;
  return (
    normalizedParam === candidateName.trim().toLowerCase() ||
    toCategorySlug(paramValue) === toCategorySlug(candidateName)
  );
}

interface ProductSearchBarProps {
  initialSearch: string;
  onSubmitSearch: (value: string | null) => void;
}

function ProductSearchBar({
  initialSearch,
  onSubmitSearch,
}: ProductSearchBarProps) {
  const searchInputId = React.useId();
  const [searchInput, setSearchInput] = React.useState(initialSearch);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmitSearch(searchInput.trim() || null);
  }

  function handleClearSearch() {
    setSearchInput('');
    if (initialSearch) {
      onSubmitSearch(null);
    }
  }

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="flex flex-1 items-center gap-2"
      role="search"
      aria-label="Search products"
    >
      <div className="relative flex-1">
        <label htmlFor={searchInputId} className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78756C]"
          aria-hidden="true"
        />
        <input
          id={searchInputId}
          name="search"
          type="text"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search products or brands"
          className="block h-11 w-full rounded-md border border-[#E6E3DB] bg-[#FAF9F6] pl-9 pr-9 text-sm text-[#151513] placeholder:text-[#78756C] transition-colors duration-150 ease-[var(--ease-ui)] focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 sm:h-9"
        />
        {searchInput ? (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search query"
            className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#55534C] transition-colors duration-150 hover:bg-[#EAE7E0] hover:text-[#151513] sm:h-7 sm:w-7"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] px-4 text-xs font-semibold text-[#151513] transition-colors duration-150 ease-[var(--ease-ui)] hover:border-[#1B4332] hover:bg-[#1B4332] hover:text-white active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9"
      >
        Search
      </button>
    </form>
  );
}

export interface ProductFilterControlsProps {
  resolvedCategory?: string;
  resolvedSubCategory?: string;
}

export function ProductFilterControls({
  resolvedCategory,
  resolvedSubCategory,
}: ProductFilterControlsProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sortSelectId = React.useId();

  const urlSearch = searchParams.get('search') ?? '';
  const urlSort = (searchParams.get('sort') as ProductSortOption | null) ?? 'newest';
  const urlCategory = searchParams.get('category') ?? '';
  const urlSubCategory = searchParams.get('subCategory') ?? '';
  const urlBrand = searchParams.get('brand') ?? '';
  const urlMinPrice = searchParams.get('minPrice') ?? '';
  const urlMaxPrice = searchParams.get('maxPrice') ?? '';

  const displayCategory = resolvedCategory || urlCategory;
  const displaySubCategory = resolvedSubCategory || urlSubCategory;

  const activeChips: Array<{
    key: string;
    prefix: string;
    value: string;
    onRemove: () => void;
  }> = [];

  if (urlSearch) {
    activeChips.push({
      key: 'search',
      prefix: 'Search',
      value: urlSearch,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { search: null })),
    });
  }

  if (urlCategory) {
    activeChips.push({
      key: 'category',
      prefix: 'Category',
      value: displayCategory,
      onRemove: () =>
        router.push(
          buildUpdatedProductsUrl(searchParams, {
            category: null,
            subCategory: null,
          })
        ),
    });
  }

  if (urlSubCategory) {
    activeChips.push({
      key: 'subCategory',
      prefix: 'Subcategory',
      value: displaySubCategory,
      onRemove: () =>
        router.push(
          buildUpdatedProductsUrl(searchParams, { subCategory: null })
        ),
    });
  }

  if (urlBrand) {
    activeChips.push({
      key: 'brand',
      prefix: 'Brand',
      value: urlBrand,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { brand: null })),
    });
  }

  if (urlMinPrice) {
    const num = Number(urlMinPrice);
    activeChips.push({
      key: 'minPrice',
      prefix: 'Min',
      value: Number.isFinite(num) ? formatCurrency(num) : urlMinPrice,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { minPrice: null })),
    });
  }

  if (urlMaxPrice) {
    const num = Number(urlMaxPrice);
    activeChips.push({
      key: 'maxPrice',
      prefix: 'Max',
      value: Number.isFinite(num) ? formatCurrency(num) : urlMaxPrice,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { maxPrice: null })),
    });
  }

  function handleSortChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextSort = event.target.value;
    router.push(
      buildUpdatedProductsUrl(searchParams, {
        sort: nextSort === 'newest' ? null : nextSort,
      })
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col items-stretch gap-2 rounded-lg border border-[#E6E3DB] bg-white p-2 sm:flex-row sm:items-center">
        <ProductSearchBar
          key={urlSearch}
          initialSearch={urlSearch}
          onSubmitSearch={(nextSearch) =>
            router.push(
              buildUpdatedProductsUrl(searchParams, { search: nextSearch })
            )
          }
        />

        <div
          aria-hidden="true"
          className="hidden h-6 w-px shrink-0 bg-[#E6E3DB] sm:block"
        />

        <div className="flex shrink-0 items-center gap-2 sm:w-56">
          <label
            htmlFor={sortSelectId}
            className="shrink-0 pl-1 text-xs font-medium text-[#55534C] sm:pl-0"
          >
            Sort
          </label>
          <Select
            id={sortSelectId}
            name="sort"
            value={
              SORT_OPTIONS.some((opt) => opt.value === urlSort)
                ? urlSort
                : 'newest'
            }
            onChange={handleSortChange}
            options={SORT_OPTIONS}
            className="h-11 border-[#E6E3DB] bg-[#FAF9F6] text-sm font-medium focus:bg-white sm:h-9 sm:text-xs"
          />
        </div>
      </div>

      {activeChips.length > 0 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          aria-label="Active filters"
        >
          {activeChips.map((chip) => {
            const fullLabel = `${chip.prefix}: ${chip.value}`;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove filter ${fullLabel}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#E6E3DB] bg-white px-3 py-1.5 text-xs transition-colors duration-150 hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0 sm:h-7 sm:px-2.5 sm:py-1"
              >
                <span className="text-[#55534C]">{chip.prefix}:</span>
                <span className="font-semibold text-[#151513]">
                  {chip.value}
                </span>
                <X className="h-3.5 w-3.5 text-[#55534C]" aria-hidden="true" />
              </button>
            );
          })}

          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-md px-2 text-xs font-semibold text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline sm:min-h-0 sm:h-7"
          >
            Clear all
          </Link>
        </div>
      ) : null}
    </div>
  );
}

interface FilterAccordionSectionProps {
  title: string;
  defaultOpen?: boolean;
  clearAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

function FilterAccordionSection({
  title,
  defaultOpen = true,
  clearAction,
  children,
  className,
}: FilterAccordionSectionProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const contentId = React.useId();

  return (
    <section className={cn('py-4 first:pt-0 last:pb-0 lg:py-3', className)}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex min-h-[44px] flex-1 items-center justify-between gap-2 rounded py-1 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[#151513] transition-colors duration-150 hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:min-h-0 lg:py-1"
        >
          <span>{title}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-[#55534C] transition-transform duration-150',
              open ? 'rotate-180' : undefined
            )}
            aria-hidden="true"
          />
        </button>
        {clearAction ? <div className="shrink-0">{clearAction}</div> : null}
      </div>

      {open ? (
        <div id={contentId} className="mt-2.5 lg:mt-2">
          {children}
        </div>
      ) : null}
    </section>
  );
}

interface PriceFilterFormProps {
  initialMin: string;
  initialMax: string;
  catalogMin: number | null;
  catalogMax: number | null;
  appliedPriceKey: string | null;
  onClearPriceFeedback: () => void;
  onApplyPrice: (minPrice: string | null, maxPrice: string | null) => void;
}

function PriceFilterForm({
  initialMin,
  initialMax,
  catalogMin,
  catalogMax,
  appliedPriceKey,
  onClearPriceFeedback,
  onApplyPrice,
}: PriceFilterFormProps) {
  const formId = React.useId();
  const [minInput, setMinInput] = React.useState(initialMin);
  const [maxInput, setMaxInput] = React.useState(initialMax);
  const [priceError, setPriceError] = React.useState<string | null>(null);

  function handlePriceSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMin = minInput.trim();
    const trimmedMax = maxInput.trim();

    if (trimmedMin !== '') {
      const minVal = Number(trimmedMin);
      if (!Number.isFinite(minVal) || minVal < 0) {
        setPriceError('Minimum price must be 0 or greater.');
        return;
      }
    }

    if (trimmedMax !== '') {
      const maxVal = Number(trimmedMax);
      if (!Number.isFinite(maxVal) || maxVal < 0) {
        setPriceError('Maximum price must be 0 or greater.');
        return;
      }
    }

    if (trimmedMin !== '' && trimmedMax !== '') {
      if (Number(trimmedMin) > Number(trimmedMax)) {
        setPriceError('Minimum price cannot exceed maximum price.');
        return;
      }
    }

    setPriceError(null);
    onApplyPrice(trimmedMin || null, trimmedMax || null);
  }

  function handleResetPrice() {
    setMinInput('');
    setMaxInput('');
    setPriceError(null);
    onClearPriceFeedback();
    if (initialMin !== '' || initialMax !== '') {
      onApplyPrice(null, null);
    }
  }

  const currentInputKey = `${minInput.trim()}|${maxInput.trim()}`;
  const justApplied = Boolean(
    appliedPriceKey &&
      currentInputKey !== '|' &&
      appliedPriceKey === currentInputKey
  );

  const hasInputsOrUrl =
    minInput.trim() !== '' ||
    maxInput.trim() !== '' ||
    initialMin !== '' ||
    initialMax !== '';

  const hasActiveUrlRange = initialMin !== '' || initialMax !== '';
  const inputsMatchActiveUrl =
    hasActiveUrlRange &&
    minInput.trim() === initialMin &&
    maxInput.trim() === initialMax;

  return (
    <form onSubmit={handlePriceSubmit} noValidate className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label
            htmlFor={`${formId}-min`}
            className="block text-xs font-medium text-[#55534C]"
          >
            Min
          </label>
          <div
            className={cn(
              'flex h-11 items-center rounded-md border bg-white px-2.5 transition-colors duration-150 focus-within:ring-2 sm:h-9',
              priceError
                ? 'border-[#9B2226] focus-within:border-[#9B2226] focus-within:ring-[#9B2226]/20'
                : 'border-[#CFCBC0] focus-within:border-[#1B4332] focus-within:ring-[#1B4332]/20'
            )}
          >
            <span
              aria-hidden="true"
              className="mr-1 select-none text-xs font-medium text-[#55534C]"
            >
              ₹
            </span>
            <input
              id={`${formId}-min`}
              name="minPrice"
              type="number"
              inputMode="numeric"
              min={0}
              value={minInput}
              onChange={(event) => {
                setMinInput(event.target.value);
                if (priceError) setPriceError(null);
                if (appliedPriceKey) onClearPriceFeedback();
              }}
              aria-label="Minimum price in rupees"
              placeholder={catalogMin !== null ? String(catalogMin) : 'Min'}
              className="w-full min-w-0 bg-transparent text-sm font-medium text-[#151513] tabular-nums placeholder:text-[#78756C] focus:outline-none sm:text-xs"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`${formId}-max`}
            className="block text-xs font-medium text-[#55534C]"
          >
            Max
          </label>
          <div
            className={cn(
              'flex h-11 items-center rounded-md border bg-white px-2.5 transition-colors duration-150 focus-within:ring-2 sm:h-9',
              priceError
                ? 'border-[#9B2226] focus-within:border-[#9B2226] focus-within:ring-[#9B2226]/20'
                : 'border-[#CFCBC0] focus-within:border-[#1B4332] focus-within:ring-[#1B4332]/20'
            )}
          >
            <span
              aria-hidden="true"
              className="mr-1 select-none text-xs font-medium text-[#55534C]"
            >
              ₹
            </span>
            <input
              id={`${formId}-max`}
              name="maxPrice"
              type="number"
              inputMode="numeric"
              min={0}
              value={maxInput}
              onChange={(event) => {
                setMaxInput(event.target.value);
                if (priceError) setPriceError(null);
                if (appliedPriceKey) onClearPriceFeedback();
              }}
              aria-label="Maximum price in rupees"
              placeholder={catalogMax !== null ? String(catalogMax) : 'Max'}
              className="w-full min-w-0 bg-transparent text-sm font-medium text-[#151513] tabular-nums placeholder:text-[#78756C] focus:outline-none sm:text-xs"
            />
          </div>
        </div>
      </div>

      {priceError ? (
        <p role="alert" className="text-xs font-medium text-[#9B2226]">
          {priceError}
        </p>
      ) : justApplied || inputsMatchActiveUrl ? (
        <p
          role="status"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] tabular-nums"
        >
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {justApplied ? 'Price filter applied' : 'Price filter active'}
          </span>
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-[#1B4332] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#133124] active:bg-[#0D241A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-8"
        >
          Apply
        </button>
        <button
          type="button"
          disabled={!hasInputsOrUrl}
          onClick={handleResetPrice}
          className="inline-flex h-11 items-center justify-center rounded-md border border-[#E6E3DB] bg-white px-3 text-xs font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-8"
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export function ProductSidebarFilters({
  categories,
  brands,
  minPrice,
  maxPrice,
}: ProductSidebarFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const brandSearchId = React.useId();

  const [showAllBrands, setShowAllBrands] = React.useState(false);
  const [brandQuery, setBrandQuery] = React.useState('');
  const [appliedPriceKey, setAppliedPriceKey] = React.useState<string | null>(
    null
  );
  const priceFeedbackTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (priceFeedbackTimerRef.current !== null) {
        window.clearTimeout(priceFeedbackTimerRef.current);
      }
    };
  }, []);

  const clearPriceFeedback = React.useCallback(() => {
    if (priceFeedbackTimerRef.current !== null) {
      window.clearTimeout(priceFeedbackTimerRef.current);
      priceFeedbackTimerRef.current = null;
    }
    setAppliedPriceKey(null);
  }, []);

  const activeCategory = searchParams.get('category') ?? '';
  const activeSubCategory = searchParams.get('subCategory') ?? '';
  const activeBrand = searchParams.get('brand') ?? '';
  const activeSort = searchParams.get('sort') ?? '';
  const urlMinPrice = searchParams.get('minPrice') ?? '';
  const urlMaxPrice = searchParams.get('maxPrice') ?? '';
  const urlPriceKey = `${urlMinPrice}|${urlMaxPrice}`;

  const totalCatalogCount = React.useMemo(
    () => categories.reduce((sum, item) => sum + item.count, 0),
    [categories]
  );

  const visibleBrands = React.useMemo(() => {
    if (showAllBrands) {
      const normalizedQuery = brandQuery.trim().toLowerCase();
      if (!normalizedQuery) return brands;
      return brands.filter((brand) =>
        brand.toLowerCase().includes(normalizedQuery)
      );
    }

    const topBrands = brands.slice(0, INITIAL_VISIBLE_BRANDS);
    if (!activeBrand) {
      return topBrands;
    }

    const matchedActive = brands.find(
      (b) => b.toLowerCase() === activeBrand.toLowerCase()
    );
    if (
      matchedActive &&
      !topBrands.some((b) => b.toLowerCase() === matchedActive.toLowerCase())
    ) {
      return [
        matchedActive,
        ...brands
          .filter((b) => b.toLowerCase() !== matchedActive.toLowerCase())
          .slice(0, INITIAL_VISIBLE_BRANDS - 1),
      ];
    }

    return topBrands;
  }, [brands, showAllBrands, brandQuery, activeBrand]);

  function applyUpdate(updates: Record<string, string | null>) {
    router.push(buildUpdatedProductsUrl(searchParams, updates));
  }

  const hasAnyFilter = Boolean(
    activeCategory ||
      activeSubCategory ||
      activeBrand ||
      urlMinPrice ||
      urlMaxPrice ||
      searchParams.get('search') ||
      (activeSort && activeSort !== 'newest')
  );

  const isAllProductsActive = !activeCategory && !activeSubCategory;

  return (
    <div className="text-sm">
      <div className="hidden items-center justify-between border-b border-[#E6E3DB] pb-3 lg:flex">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534C]">
          Filters
        </span>
        {hasAnyFilter ? (
          <Link
            href="/products"
            className="text-xs font-semibold text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline"
          >
            Reset all
          </Link>
        ) : null}
      </div>

      <div className="divide-y divide-[#E6E3DB] lg:pt-3">
        <FilterAccordionSection
          title="Categories"
          clearAction={
            activeCategory || activeSubCategory ? (
              <button
                type="button"
                onClick={() =>
                  applyUpdate({ category: null, subCategory: null })
                }
                className="rounded px-1.5 py-0.5 text-xs font-medium text-[#1B4332] hover:underline"
              >
                Clear
              </button>
            ) : null
          }
        >
          {categories.length === 0 ? (
            <p className="text-xs text-[#55534C]">No categories found.</p>
          ) : (
            <ul className="space-y-0.5">
              <li>
                <Link
                  href={buildUpdatedProductsUrl(searchParams, {
                    category: null,
                    subCategory: null,
                  })}
                  aria-current={isAllProductsActive ? 'true' : undefined}
                  className={cn(
                    'flex min-h-[44px] items-center justify-between gap-2 border-l-2 py-2 pl-3 pr-2 text-sm transition-colors duration-150 lg:min-h-0 lg:py-1',
                    isAllProductsActive
                      ? 'border-[#1B4332] bg-[#EAF3EE]/60 font-semibold text-[#1B4332]'
                      : 'border-transparent font-semibold text-[#151513] hover:border-[#CFCBC0] hover:bg-[#FAF9F6]'
                  )}
                >
                  <span>All Products</span>
                  <span className="text-xs font-medium text-[#55534C] tabular-nums">
                    {totalCatalogCount}
                  </span>
                </Link>
              </li>

              {categories.map((category) => {
                const isCatActive = matchesFacetName(
                  activeCategory,
                  category.name
                );
                const isParentCurrent = isCatActive && !activeSubCategory;
                const toggleHref = buildUpdatedProductsUrl(searchParams, {
                  category: isParentCurrent ? null : category.name,
                  subCategory: null,
                });

                return (
                  <li key={category.name}>
                    <Link
                      href={toggleHref}
                      aria-current={isParentCurrent ? 'true' : undefined}
                      className={cn(
                        'flex min-h-[44px] items-center justify-between gap-2 border-l-2 py-2 pl-3 pr-2 text-sm transition-colors duration-150 lg:min-h-0 lg:py-1',
                        isParentCurrent
                          ? 'border-[#1B4332] bg-[#EAF3EE]/60 font-semibold text-[#1B4332]'
                          : isCatActive
                            ? 'border-[#C4DDD0] font-semibold text-[#151513]'
                            : 'border-transparent font-medium text-[#151513] hover:border-[#CFCBC0] hover:bg-[#FAF9F6]'
                      )}
                    >
                      <span className="truncate">{category.name}</span>
                      <span className="shrink-0 text-xs text-[#55534C] tabular-nums">
                        {category.count}
                      </span>
                    </Link>

                    {category.subCategories.length > 0 ? (
                      <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-[#E6E3DB]">
                        {category.subCategories.map((subCategory) => {
                          const isSubActive =
                            (isCatActive || !activeCategory) &&
                            matchesFacetName(activeSubCategory, subCategory.name);
                          const subHref = buildUpdatedProductsUrl(
                            searchParams,
                            {
                              category: category.name,
                              subCategory: isSubActive
                                ? null
                                : subCategory.name,
                            }
                          );

                          return (
                            <li key={`${category.name}-${subCategory.name}`}>
                              <Link
                                href={subHref}
                                aria-current={isSubActive ? 'true' : undefined}
                                className={cn(
                                  '-ml-px flex min-h-[44px] items-center justify-between gap-2 border-l-2 py-2 pl-3 pr-2 text-[13px] transition-colors duration-150 lg:min-h-0 lg:py-0.5',
                                  isSubActive
                                    ? 'border-[#1B4332] bg-[#EAF3EE]/60 font-semibold text-[#1B4332]'
                                    : 'border-transparent text-[#55534C] hover:border-[#CFCBC0] hover:bg-[#FAF9F6] hover:text-[#151513]'
                                )}
                              >
                                <span className="truncate">
                                  {subCategory.name}
                                </span>
                                <span className="shrink-0 text-xs text-[#55534C] tabular-nums">
                                  {subCategory.count}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </FilterAccordionSection>

        <FilterAccordionSection
          title="Brands"
          clearAction={
            activeBrand ? (
              <button
                type="button"
                onClick={() => applyUpdate({ brand: null })}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-[#1B4332] hover:underline"
              >
                Clear
              </button>
            ) : null
          }
        >
          {brands.length === 0 ? (
            <p className="text-xs text-[#55534C]">No brands found.</p>
          ) : (
            <div className="space-y-2">
              {showAllBrands && brands.length > INITIAL_VISIBLE_BRANDS ? (
                <div className="relative">
                  <label htmlFor={brandSearchId} className="sr-only">
                    Filter brands list
                  </label>
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78756C]"
                    aria-hidden="true"
                  />
                  <input
                    id={brandSearchId}
                    type="text"
                    value={brandQuery}
                    onChange={(event) => setBrandQuery(event.target.value)}
                    placeholder="Filter brands"
                    className="block h-11 w-full rounded-md border border-[#E6E3DB] bg-[#FAF9F6] pl-8 pr-10 text-xs text-[#151513] placeholder:text-[#78756C] transition-colors duration-150 focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 lg:h-8 lg:pr-8"
                  />
                  {brandQuery ? (
                    <button
                      type="button"
                      onClick={() => setBrandQuery('')}
                      aria-label="Clear brand filter search"
                      className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-[#55534C] hover:bg-[#EAE7E0] hover:text-[#151513] lg:right-1.5 lg:h-6 lg:w-6"
                    >
                      <X className="h-3.5 w-3.5 lg:h-3 lg:w-3" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ) : null}

              {visibleBrands.length === 0 ? (
                <p className="py-1 text-xs text-[#55534C]">
                  No brands match &ldquo;{brandQuery.trim()}&rdquo;.
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {visibleBrands.map((brand) => {
                    const isBrandActive =
                      activeBrand.toLowerCase() === brand.toLowerCase();

                    return (
                      <li key={brand}>
                        <button
                          type="button"
                          onClick={() =>
                            applyUpdate({ brand: isBrandActive ? null : brand })
                          }
                          aria-pressed={isBrandActive}
                          className="group/brand flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-1.5 py-2 text-left text-sm transition-colors duration-150 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:min-h-0 lg:py-1.5"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150',
                                isBrandActive
                                  ? 'border-[#1B4332] bg-[#1B4332] text-white'
                                  : 'border-[#CFCBC0] bg-white group-hover/brand:border-[#151513]'
                              )}
                            >
                              {isBrandActive ? (
                                <Check className="h-3 w-3 stroke-[2.5]" />
                              ) : null}
                            </span>
                            <span
                              className={cn(
                                'truncate',
                                isBrandActive
                                  ? 'font-semibold text-[#151513]'
                                  : 'text-[#55534C] group-hover/brand:text-[#151513]'
                              )}
                            >
                              {brand}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {brands.length > INITIAL_VISIBLE_BRANDS ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowAllBrands((prev) => {
                      const next = !prev;
                      if (!next) setBrandQuery('');
                      return next;
                    });
                  }}
                  aria-expanded={showAllBrands}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded px-1.5 py-1 text-xs font-semibold text-[#1B4332] transition-colors duration-150 hover:bg-[#EAF3EE]/60 hover:text-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] lg:min-h-0"
                >
                  <span>
                    {showAllBrands
                      ? 'Show fewer'
                      : `Show all ${brands.length} brands`}
                  </span>
                  {showAllBrands ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              ) : null}
            </div>
          )}
        </FilterAccordionSection>

        <FilterAccordionSection
          title="Price Range"
          clearAction={
            urlMinPrice || urlMaxPrice ? (
              <button
                type="button"
                onClick={() =>
                  applyUpdate({ minPrice: null, maxPrice: null })
                }
                className="rounded px-1.5 py-0.5 text-xs font-medium text-[#1B4332] hover:underline"
              >
                Clear
              </button>
            ) : null
          }
        >
          <div className="space-y-3">
            {minPrice !== null && maxPrice !== null ? (
              <p className="text-xs text-[#55534C] tabular-nums">
                Catalog: {formatCurrency(minPrice)} to{' '}
                {formatCurrency(maxPrice)}
              </p>
            ) : null}

            <PriceFilterForm
              key={urlPriceKey}
              initialMin={urlMinPrice}
              initialMax={urlMaxPrice}
              catalogMin={minPrice}
              catalogMax={maxPrice}
              appliedPriceKey={appliedPriceKey}
              onClearPriceFeedback={clearPriceFeedback}
              onApplyPrice={(nextMin, nextMax) => {
                if (priceFeedbackTimerRef.current !== null) {
                  window.clearTimeout(priceFeedbackTimerRef.current);
                  priceFeedbackTimerRef.current = null;
                }
                const targetKey = `${nextMin ?? ''}|${nextMax ?? ''}`;
                if (targetKey !== '|') {
                  setAppliedPriceKey(targetKey);
                  priceFeedbackTimerRef.current = window.setTimeout(() => {
                    setAppliedPriceKey(null);
                    priceFeedbackTimerRef.current = null;
                  }, 2400);
                } else {
                  setAppliedPriceKey(null);
                }
                applyUpdate({ minPrice: nextMin, maxPrice: nextMax });
              }}
            />
          </div>
        </FilterAccordionSection>
      </div>
    </div>
  );
}
