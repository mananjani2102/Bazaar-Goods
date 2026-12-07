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
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'RETURN_REQUESTED', label: 'Return Requested' },
  { value: 'RETURNED', label: 'Returned' },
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
    <div className="space-y-3 rounded-md border border-[#D5D9DF] bg-background p-3.5">
      <nav
        aria-label="Admin order status filters"
        className="flex flex-wrap items-center gap-1.5"
      >
        {ADMIN_ORDER_TABS.map((tab) => {
          const isActive = tab.value === activeTab;
          return (
            <Link
              key={tab.value}
              href={buildAdminOrdersHref(tab.value, currentSearch)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 items-center rounded border px-2.5 text-xs font-medium transition-colors duration-150',
                isActive
                  ? 'border-[#181B20] bg-[#181B20] font-semibold text-white'
                  : 'border-[#D5D9DF] bg-background text-secondary hover:bg-[#F8F9FA] hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label="Search orders"
        className="flex flex-col gap-2 border-t border-[#E5E7EB] pt-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <label htmlFor={searchInputId} className="sr-only">
            Search orders by order number or customer email
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            name="search"
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search by order number (ORD-...) or customer email"
            className="block h-9 w-full rounded border border-border-strong bg-background pl-8 pr-3 text-[13px] text-foreground placeholder:text-subtle-text transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" variant="primary" size="sm" className="h-9">
            Search
          </Button>

          {showClearButton ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearSearch}
              className="h-9"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Search</span>
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
