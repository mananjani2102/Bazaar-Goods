'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/config';
import type { ProductSortOption } from '@/lib/validations/query';

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export interface SubCategoryItem {
  category: string;
  subCategory: string;
}

export interface ProductSidebarFiltersProps {
  categories: string[];
  subCategories: SubCategoryItem[];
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
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
          aria-hidden="true"
        />
        <Input
          id={searchInputId}
          name="search"
          type="text"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search products, brands, or categories"
          className="pl-9 pr-8"
        />
        {searchInput ? (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search query"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-secondary transition-colors duration-150 hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <Button type="submit" variant="secondary" size="md">
        Search
      </Button>
    </form>
  );
}

export function ProductFilterControls() {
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

  const activeChips: Array<{
    key: string;
    label: string;
    onRemove: () => void;
  }> = [];

  if (urlSearch) {
    activeChips.push({
      key: 'search',
      label: `Search: ${urlSearch}`,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { search: null })),
    });
  }

  if (urlCategory) {
    activeChips.push({
      key: 'category',
      label: `Category: ${urlCategory}`,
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
      label: `Subcategory: ${urlSubCategory}`,
      onRemove: () =>
        router.push(
          buildUpdatedProductsUrl(searchParams, { subCategory: null })
        ),
    });
  }

  if (urlBrand) {
    activeChips.push({
      key: 'brand',
      label: `Brand: ${urlBrand}`,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { brand: null })),
    });
  }

  if (urlMinPrice) {
    const num = Number(urlMinPrice);
    activeChips.push({
      key: 'minPrice',
      label: `Min: ${Number.isFinite(num) ? formatCurrency(num) : urlMinPrice}`,
      onRemove: () =>
        router.push(buildUpdatedProductsUrl(searchParams, { minPrice: null })),
    });
  }

  if (urlMaxPrice) {
    const num = Number(urlMaxPrice);
    activeChips.push({
      key: 'maxPrice',
      label: `Max: ${Number.isFinite(num) ? formatCurrency(num) : urlMaxPrice}`,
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

  function handleClearAll() {
    router.push('/products');
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ProductSearchBar
          key={urlSearch}
          initialSearch={urlSearch}
          onSubmitSearch={(nextSearch) =>
            router.push(buildUpdatedProductsUrl(searchParams, { search: nextSearch }))
          }
        />

        <div className="flex items-center gap-2 sm:w-56">
          <label
            htmlFor={sortSelectId}
            className="shrink-0 text-xs font-medium text-secondary"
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
          />
        </div>
      </div>

      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove filter ${chip.label}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-muted"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-secondary" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="rounded-md px-2 py-1 text-xs font-medium text-accent transition-colors duration-150 hover:underline"
          >
            Clear all filters
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface PriceFilterFormProps {
  initialMin: string;
  initialMax: string;
  catalogMin: number | null;
  catalogMax: number | null;
  onApplyPrice: (minPrice: string | null, maxPrice: string | null) => void;
}

function PriceFilterForm({
  initialMin,
  initialMax,
  catalogMin,
  catalogMax,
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

  return (
    <form onSubmit={handlePriceSubmit} noValidate className="mt-3 space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <Input
          id={`${formId}-min`}
          name="minPrice"
          label="Min"
          type="number"
          min={0}
          value={minInput}
          onChange={(event) => {
            setMinInput(event.target.value);
            if (priceError) setPriceError(null);
          }}
          aria-label="Minimum price"
          placeholder={catalogMin !== null ? String(catalogMin) : 'Min'}
          className="h-9 text-xs"
        />
        <Input
          id={`${formId}-max`}
          name="maxPrice"
          label="Max"
          type="number"
          min={0}
          value={maxInput}
          onChange={(event) => {
            setMaxInput(event.target.value);
            if (priceError) setPriceError(null);
          }}
          aria-label="Maximum price"
          placeholder={catalogMax !== null ? String(catalogMax) : 'Max'}
          className="h-9 text-xs"
        />
      </div>
      {priceError ? (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {priceError}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        className="w-full"
      >
        Apply Price Filter
      </Button>
    </form>
  );
}

export function ProductSidebarFilters({
  categories,
  subCategories,
  brands,
  minPrice,
  maxPrice,
}: ProductSidebarFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get('category') ?? '';
  const activeSubCategory = searchParams.get('subCategory') ?? '';
  const activeBrand = searchParams.get('brand') ?? '';
  const urlMinPrice = searchParams.get('minPrice') ?? '';
  const urlMaxPrice = searchParams.get('maxPrice') ?? '';
  const urlPriceKey = `${urlMinPrice}|${urlMaxPrice}`;

  const subCategoriesByCategory = React.useMemo(() => {
    const map = new Map<string, string[]>();
    for (const item of subCategories) {
      const existing = map.get(item.category) ?? [];
      if (!existing.includes(item.subCategory)) {
        existing.push(item.subCategory);
        map.set(item.category, existing);
      }
    }
    return map;
  }, [subCategories]);

  function applyUpdate(updates: Record<string, string | null>) {
    router.push(buildUpdatedProductsUrl(searchParams, updates));
  }

  function handleResetAll() {
    router.push('/products');
  }

  const hasAnyFilter = Boolean(
    activeCategory ||
      activeSubCategory ||
      activeBrand ||
      urlMinPrice ||
      urlMaxPrice ||
      searchParams.get('search') ||
      searchParams.get('sort')
  );

  return (
    <div className="space-y-6 text-sm">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Categories
          </h3>
          {hasAnyFilter ? (
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-medium text-accent transition-colors duration-150 hover:underline"
            >
              Reset
            </button>
          ) : null}
        </div>

        {categories.length === 0 ? (
          <p className="mt-2 text-xs text-secondary">No categories found.</p>
        ) : (
          <ul className="mt-2.5 space-y-1">
            <li>
              <button
                type="button"
                onClick={() =>
                  applyUpdate({ category: null, subCategory: null })
                }
                aria-current={!activeCategory ? 'true' : undefined}
                className={cn(
                  'block w-full rounded px-2 py-1.5 text-left text-sm transition-colors duration-150',
                  !activeCategory
                    ? 'bg-accent-subtle font-semibold text-accent'
                    : 'font-medium text-foreground hover:bg-muted'
                )}
              >
                All Products
              </button>
            </li>
            {categories.map((category) => {
              const subs = subCategoriesByCategory.get(category) ?? [];
              const isCatActive =
                activeCategory.toLowerCase() === category.toLowerCase();

              return (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() =>
                      applyUpdate({
                        category: isCatActive && !activeSubCategory ? null : category,
                        subCategory: null,
                      })
                    }
                    aria-current={
                      isCatActive && !activeSubCategory ? 'true' : undefined
                    }
                    className={cn(
                      'block w-full rounded px-2 py-1.5 text-left text-sm font-medium transition-colors duration-150',
                      isCatActive && !activeSubCategory
                        ? 'bg-accent-subtle text-accent'
                        : isCatActive
                          ? 'text-foreground'
                          : 'text-secondary hover:bg-muted hover:text-foreground'
                    )}
                  >
                    {category}
                  </button>
                  {subs.length > 0 ? (
                    <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-2">
                      {subs.map((subCategory) => {
                        const isSubActive =
                          isCatActive &&
                          activeSubCategory.toLowerCase() ===
                            subCategory.toLowerCase();

                        return (
                          <li key={`${category}-${subCategory}`}>
                            <button
                              type="button"
                              onClick={() =>
                                applyUpdate({
                                  category,
                                  subCategory: isSubActive ? null : subCategory,
                                })
                              }
                              aria-current={isSubActive ? 'true' : undefined}
                              className={cn(
                                'block w-full rounded px-2 py-1 text-left text-xs transition-colors duration-150',
                                isSubActive
                                  ? 'bg-accent-subtle font-semibold text-accent'
                                  : 'text-secondary hover:bg-muted hover:text-foreground'
                              )}
                            >
                              {subCategory}
                            </button>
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
      </div>

      <div className="border-t border-border pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Brands
          </h3>
          {activeBrand ? (
            <button
              type="button"
              onClick={() => applyUpdate({ brand: null })}
              className="text-xs font-medium text-accent transition-colors duration-150 hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>
        {brands.length === 0 ? (
          <p className="mt-2 text-xs text-secondary">No brands found.</p>
        ) : (
          <ul className="mt-2.5 max-h-48 space-y-1 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const isBrandActive =
                activeBrand.toLowerCase() === brand.toLowerCase();
              return (
                <li key={brand}>
                  <button
                    type="button"
                    onClick={() =>
                      applyUpdate({ brand: isBrandActive ? null : brand })
                    }
                    aria-current={isBrandActive ? 'true' : undefined}
                    className={cn(
                      'block w-full rounded px-2 py-1 text-left text-sm transition-colors duration-150',
                      isBrandActive
                        ? 'bg-accent-subtle font-semibold text-accent'
                        : 'text-secondary hover:bg-muted hover:text-foreground'
                    )}
                  >
                    {brand}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-border pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Price Range
          </h3>
          {urlMinPrice || urlMaxPrice ? (
            <button
              type="button"
              onClick={() => {
                applyUpdate({ minPrice: null, maxPrice: null });
              }}
              className="text-xs font-medium text-accent transition-colors duration-150 hover:underline"
            >
              Clear
            </button>
          ) : null}
        </div>
        {minPrice !== null && maxPrice !== null ? (
          <p className="mt-1 text-xs text-secondary">
            Catalog: {formatCurrency(minPrice)} to {formatCurrency(maxPrice)}
          </p>
        ) : null}
        <PriceFilterForm
          key={urlPriceKey}
          initialMin={urlMinPrice}
          initialMax={urlMaxPrice}
          catalogMin={minPrice}
          catalogMax={maxPrice}
          onApplyPrice={(nextMin, nextMax) =>
            applyUpdate({ minPrice: nextMin, maxPrice: nextMax })
          }
        />
      </div>
    </div>
  );
}
