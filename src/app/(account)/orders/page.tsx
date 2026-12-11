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
import { RETURN_WINDOW_DAYS, formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { getAllowedNextStatuses } from '@/lib/order-status';
import {
  listUserOrders,
  type UserOrderFilter,
} from '@/lib/services/order.service';
import type { SerializedOrder } from '@/types';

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

const EMPTY_STATE_COPY: Record<
  UserOrderFilter,
  { title: string; description: string }
> = {
  all: {
    title: 'No orders yet',
    description:
      'When you place a Cash on Delivery order, tracking details and status updates will appear here.',
  },
  active: {
    title: 'No active orders',
    description:
      'Orders that are pending, confirmed, or shipped will appear here.',
  },
  delivered: {
    title: 'No delivered orders yet',
    description:
      'Delivered orders and return eligibility will appear here once an order arrives.',
  },
  cancelled: {
    title: 'No cancelled orders',
    description:
      'Orders cancelled by you or declined before dispatch will appear here.',
  },
  returns: {
    title: 'No return requests',
    description: `Return requests submitted within the ${RETURN_WINDOW_DAYS}-day return window will appear here.`,
  },
};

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

function getQuickActionHint(order: SerializedOrder, now: Date): string | null {
  const allowedNext = getAllowedNextStatuses(
    order.status,
    'USER',
    order.deliveredAt,
    now
  );

  if (allowedNext.includes('CANCELLED')) {
    return 'Cancellation available';
  }
  if (allowedNext.includes('RETURN_REQUESTED')) {
    return 'Eligible for return';
  }
  return null;
}

function getItemSummaryLine(order: SerializedOrder): string {
  const firstItem = order.items[0];
  if (!firstItem) {
    return '';
  }

  const parts: string[] = [];
  if (firstItem.variant) {
    parts.push(`Variant: ${firstItem.variant}`);
  } else if (order.items.length === 1) {
    parts.push(`Qty: ${firstItem.quantity}`);
  }

  const extraItemCount = Math.max(0, order.items.length - 1);
  if (extraItemCount > 0) {
    parts.push(
      `+${extraItemCount} more ${extraItemCount === 1 ? 'item' : 'items'}`
    );
  }

  return parts.join(' · ');
}

function OrdersPageSkeleton() {
  return (
    <div aria-label="Loading orders">
      <div className="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-36 sm:h-9" />
        </div>
        <Skeleton className="h-4 w-44" />
      </div>

      <div className="flex items-center gap-6 border-b border-[#E6E3DB] pb-3">
        <Skeleton className="h-5 w-8" />
        <Skeleton className="h-5 w-14" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>

      <div className="mt-6 space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] bg-[#FAF9F6] px-5 py-3">
              <div className="flex flex-wrap items-center gap-6">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-20 rounded-md" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <div className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <Skeleton className="h-[60px] w-[60px] shrink-0 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-56 max-w-full" />
                  <Skeleton className="h-3.5 w-36" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-md sm:h-9 sm:w-32" />
            </div>
          </div>
        ))}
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
  const now = new Date();

  const startCount =
    result.items.length === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount =
    result.items.length === 0
      ? 0
      : Math.min(result.page * result.limit, result.total);
  const isOutOfRangePage = result.total > 0 && result.items.length === 0;
  const emptyCopy = EMPTY_STATE_COPY[filter];

  return (
    <div>
      <header className="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            ORDER HISTORY
          </p>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-[30px]">
            My Orders
          </h1>
        </div>
        <p className="text-sm text-[#55534C] tabular-nums">
          {result.total === 0
            ? '0 orders'
            : isOutOfRangePage
              ? `${result.total} ${result.total === 1 ? 'order' : 'orders'} across ${result.totalPages} ${result.totalPages === 1 ? 'page' : 'pages'}`
              : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'order' : 'orders'}`}
        </p>
      </header>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#E6E3DB]"
        />
        <nav
          aria-label="Order status filters"
          className="relative flex items-center gap-6 overflow-x-auto"
        >
          {ORDER_FILTER_TABS.map((tab) => {
            const isActive = tab.value === filter;
            return (
              <Link
                key={tab.value}
                href={tab.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border-b-2 pb-3 pt-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332] sm:pt-1',
                  isActive
                    ? 'border-[#1B4332] font-semibold text-[#151513]'
                    : 'border-transparent font-medium text-[#55534C] hover:text-[#151513]'
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          surface="white"
          iconSurface="subtle"
          className="mt-6 py-14 sm:py-16"
          icon={
            filter === 'all' ? (
              <ShoppingBag className="h-5 w-5" />
            ) : (
              <Package className="h-5 w-5" />
            )
          }
          title={
            isOutOfRangePage
              ? `No orders on page ${result.page}`
              : emptyCopy.title
          }
          description={
            isOutOfRangePage
              ? `There ${result.totalPages === 1 ? 'is' : 'are'} only ${result.totalPages} ${result.totalPages === 1 ? 'page' : 'pages'} of orders.`
              : emptyCopy.description
          }
          action={
            isOutOfRangePage ? (
              <Link
                href={buildOrdersCallbackPath(filter, 1)}
                className="inline-flex h-11 items-center rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9"
              >
                Go to page 1
              </Link>
            ) : filter === 'all' ? (
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
              >
                <span>Browse products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/orders"
                  className="inline-flex h-11 items-center rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9"
                >
                  View all orders
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center gap-1.5 rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9"
                >
                  <span>Browse products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )
          }
        />
      ) : (
        <div>
          <ul className="mt-6 space-y-4" aria-label="Orders list">
            {result.items.map((order) => {
              const totalItems = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const firstItem = order.items[0];
              const itemSummary = getItemSummaryLine(order);
              const quickActionHint = getQuickActionHint(order, now);

              return (
                <li
                  key={order.id}
                  className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white transition-colors duration-150 hover:border-[#C7C2B6]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#EFECE6] bg-[#FAF9F6] px-5 py-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono font-semibold text-[#151513] transition-colors duration-150 hover:text-[#1B4332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                      >
                        {order.orderNumber}
                      </Link>
                      <span className="text-[#55534C] tabular-nums">
                        Placed {formatDateTime(order.createdAt)}
                      </span>
                      <span className="text-[#55534C] tabular-nums">
                        {totalItems} {totalItems === 1 ? 'item' : 'items'} ·{' '}
                        {order.paymentMethod}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <OrderStatusBadge status={order.status} size="sm" showDot />
                      <span className="text-sm font-semibold text-[#151513] tabular-nums">
                        <span className="mr-1 text-xs font-normal text-[#55534C]">
                          Total
                        </span>
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      {firstItem ? (
                        <div className="h-[60px] w-[60px] shrink-0">
                          <ProductImage
                            src={firstItem.image}
                            alt={firstItem.name}
                            name={firstItem.name}
                            sizes="60px"
                            className="h-[60px] w-[60px] border-[#E6E3DB]"
                          />
                        </div>
                      ) : (
                        <div
                          className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#F3F1EC] text-[#55534C]"
                          aria-hidden="true"
                        >
                          <Package className="h-5 w-5" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate text-[15px] font-semibold text-[#151513]">
                          {firstItem ? firstItem.name : order.orderNumber}
                        </p>
                        {itemSummary || quickActionHint ? (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                            {itemSummary ? (
                              <span className="text-[#55534C]">
                                {itemSummary}
                              </span>
                            ) : null}
                            {quickActionHint ? (
                              <span className="font-medium text-[#1B4332]">
                                {quickActionHint}
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/orders/${order.id}`}
                        className="group inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-[#CFCBC0] bg-white px-3.5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-9 sm:w-auto"
                      >
                        <span>View details</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                          aria-hidden="true"
                        />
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
