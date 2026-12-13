'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export const ADMIN_ORDER_TABS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'ALL', label: 'All' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'RETURN_REQUESTED', label: 'Return Requested' },
  { value: 'RETURNED', label: 'Returned' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'RETURN_REJECTED', label: 'Return Rejected' },
] as const;

export interface AdminOrderFiltersProps {
  activeTab: string;
  preservedStatusParam: string;
  currentSearch: string;
}

function buildAdminOrdersHref(statusValue: string, searchValue?: string): string {
  const params = new URLSearchParams();
  if (statusValue) {
    params.set('status', statusValue);
  }
  const trimmedSearch = searchValue?.trim();
  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }
  const qs = params.toString();
  return qs ? `/admin/orders?${qs}` : '/admin/orders';
}

export function AdminOrderFilters({
  activeTab,
  preservedStatusParam,
  currentSearch,
}: AdminOrderFiltersProps) {
  const router = useRouter();
  const searchInputId = React.useId();
  const [searchValue, setSearchValue] = React.useState(currentSearch);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildAdminOrdersHref(preservedStatusParam, searchValue));
  }

  function handleClearSearch() {
    setSearchValue('');
    router.push(buildAdminOrdersHref(preservedStatusParam));
  }

  const showClearButton =
    currentSearch.trim().length > 0 || searchValue.trim().length > 0;

  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <nav
          aria-label="Admin order status filters"
          className="flex items-center gap-5 overflow-x-auto px-4"
        >
          {ADMIN_ORDER_TABS.map((tab) => {
            const isActive = tab.value === activeTab;
            return (
              <Link
                key={tab.value}
                href={buildAdminOrdersHref(tab.value, currentSearch)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'shrink-0 whitespace-nowrap border-b-2 py-3 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0F172A]',
                  isActive
                    ? 'border-[#0F172A] font-semibold text-slate-900'
                    : 'border-transparent font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label="Search orders"
        className="flex flex-col items-stretch justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor={searchInputId} className="sr-only">
            Search orders by order number or customer email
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
            placeholder="Search by order # or customer email..."
            className="block h-9 w-full rounded-md border border-slate-300 bg-white pl-8.5 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          {showClearButton ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearSearch}
              className="h-9 border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="h-9 bg-[#0F172A] text-white hover:bg-[#1E293B]"
          >
            Search
          </Button>
        </div>
      </form>
    </div>
  );
}
