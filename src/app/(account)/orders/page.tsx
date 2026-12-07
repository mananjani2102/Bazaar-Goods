import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Package, ShoppingBag } from 'lucide-react';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { Pagination } from '@/components/store/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { cn } from '@/lib/cn';
import { APP_TIMEZONE, formatCurrency } from '@/lib/config';
import {
  listUserOrders,
  type UserOrderFilter,
} from '@/lib/services/order.service';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View, filter, and manage your Cash on Delivery orders.',
  robots: { index: false, follow: false },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

const ORDER_FILTER_TABS: ReadonlyArray<{
  value: UserOrderFilter;
  label: string;
  href: string;
}> = [
  { value: 'all', label: 'All', href: '/orders' },
  { value: 'active', label: 'Active', href: '/orders?status=active' },
  { value: 'delivered', label: 'Delivered', href: '/orders?status=delivered' },
  { value: 'cancelled', label: 'Cancelled', href: '/orders?status=cancelled' },
  { value: 'returns', label: 'Returns', href: '/orders?status=returns' },
];

const VALID_FILTERS = new Set<UserOrderFilter>([
  'all',
  'active',
  'delivered',
  'cancelled',
  'returns',
]);

function readSingleParam(
  raw: RawSearchParams,
  key: string
): string | undefined {
  const value = raw[key];
  if (Array.isArray(value)) {
    return value[0]?.trim() || undefined;
  }
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
}

function parseFilter(rawStatus: string | undefined): UserOrderFilter {
  if (rawStatus && VALID_FILTERS.has(rawStatus as UserOrderFilter)) {
    return rawStatus as UserOrderFilter;
  }
  return 'all';
}

function parsePage(rawPage: string | undefined): number {
  if (!rawPage) return 1;
  const parsed = Number(rawPage);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

function buildOrdersCallbackPath(filter: UserOrderFilter, page: number): string {
  const params = new URLSearchParams();
  if (filter !== 'all') {
    params.set('status', filter);
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  const qs = params.toString();
  return qs ? `/orders?${qs}` : '/orders';
}

function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: APP_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function OrdersPageSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading orders">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-16" />
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-20" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
    </div>
  );
}

async function OrdersContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const rawParams = await searchParams;
  const filter = parseFilter(readSingleParam(rawParams, 'status'));
  const page = parsePage(readSingleParam(rawParams, 'page'));

  const user = await requirePageUser(buildOrdersCallbackPath(filter, page));
  const result = await listUserOrders(user.id, filter, page, 10);

  const startCount =
    result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount = Math.min(result.page * result.limit, result.total);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          My Orders
        </h1>
        <p className="text-sm text-secondary">
          {result.total === 0
            ? 'Track Cash on Delivery orders, cancellations, and return requests.'
            : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'order' : 'orders'}.`}
        </p>
      </div>

      <nav
        aria-label="Order status filters"
        className="flex flex-wrap items-center gap-2 border-b border-border pb-4"
      >
        {ORDER_FILTER_TABS.map((tab) => {
          const isActive = tab.value === filter;
          return (
            <Link
              key={tab.value}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'inline-flex h-9 items-center rounded-md border px-3.5 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border-strong bg-background text-secondary hover:bg-surface hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {result.items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="No orders found"
          description={
            filter === 'all'
              ? 'You have not placed any orders yet.'
              : 'No orders match the selected status filter.'
          }
          action={
            filter === 'all' ? (
              <Link
                href="/products"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/orders"
                className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                View All Orders
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <ul className="space-y-4" aria-label="Orders list">
            {result.items.map((order) => {
              const totalItems = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const firstItem = order.items[0];
              const extraItemCount = Math.max(0, order.items.length - 1);

              return (
                <li
                  key={order.id}
                  className="rounded-lg border border-border bg-background transition-colors duration-150 hover:border-border-strong"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-secondary">
                          Order
                        </p>
                        <Link
                          href={`/orders/${order.id}`}
                          className="text-sm font-semibold text-foreground hover:text-accent hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-secondary">
                          Placed
                        </p>
                        <p className="text-sm text-foreground">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-secondary">
                          Items
                        </p>
                        <p className="text-sm text-foreground">
                          {totalItems} {totalItems === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                    </div>

                    <OrderStatusBadge status={order.status} size="md" />
                  </div>

                  <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {firstItem ? (
                        <div className="w-14 shrink-0">
                          <ProductImage
                            src={firstItem.image}
                            alt={firstItem.name}
                            name={firstItem.name}
                            sizes="56px"
                          />
                        </div>
                      ) : (
                        <div
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-secondary"
                          aria-hidden="true"
                        >
                          <Package className="h-5 w-5" />
                        </div>
                      )}

                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate text-sm font-medium text-foreground">
                          {firstItem ? firstItem.name : order.orderNumber}
                        </p>
                        <p className="text-xs text-secondary">
                          {extraItemCount > 0
                            ? `Plus ${extraItemCount} more ${extraItemCount === 1 ? 'product' : 'products'}`
                            : firstItem?.variant
                              ? `Variant: ${firstItem.variant}`
                              : 'Cash on Delivery'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:border-t-0 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-xs text-secondary">Total</p>
                        <p className="text-base font-semibold text-foreground tabular-nums">
                          {formatCurrency(order.total)}
                        </p>
                      </div>

                      <Link
                        href={`/orders/${order.id}`}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border-strong bg-background px-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                      >
                        <span>View Order</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            basePath="/orders"
            searchParams={filter !== 'all' ? { status: filter } : undefined}
          />
        </div>
      )}
    </div>
  );
}

export default function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<OrdersPageSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
