import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { AdminOrderFilters } from '@/components/admin/AdminOrderFilters';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { Pagination } from '@/components/store/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { ORDER_STATUS_META } from '@/lib/order-status';
import { listAdminOrders } from '@/lib/services/order.service';
import { ORDER_STATUS_VALUES } from '@/lib/validations/order';
import type { OrderStatus, SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Manage Orders',
  description:
    'Review, filter, search, and process customer Cash on Delivery orders.',
  robots: { index: false, follow: false },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

const ADMIN_ORDER_STATUS_SET = new Set<string>(ORDER_STATUS_VALUES);
const LEGACY_GROUP_FILTERS = new Set<string>([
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

function parsePage(rawPage: string | undefined): number {
  if (!rawPage) return 1;
  const parsed = Number(rawPage);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

function resolveStatusFilter(rawStatus: string | undefined): {
  activeTab: string;
  preservedStatusParam: string;
  serviceStatus: string;
  headingLabel: string;
} {
  if (!rawStatus) {
    return {
      activeTab: 'PENDING',
      preservedStatusParam: 'PENDING',
      serviceStatus: 'PENDING',
      headingLabel: 'Pending',
    };
  }

  if (rawStatus === 'ALL' || rawStatus === 'all') {
    return {
      activeTab: 'ALL',
      preservedStatusParam: 'ALL',
      serviceStatus: 'all',
      headingLabel: 'All',
    };
  }

  if (ADMIN_ORDER_STATUS_SET.has(rawStatus)) {
    return {
      activeTab: rawStatus,
      preservedStatusParam: rawStatus,
      serviceStatus: rawStatus,
      headingLabel: ORDER_STATUS_META[rawStatus as OrderStatus].label,
    };
  }

  if (LEGACY_GROUP_FILTERS.has(rawStatus)) {
    const labelMap: Record<string, string> = {
      active: 'Confirmed / Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled / Rejected',
      returns: 'Returns',
    };
    return {
      activeTab: rawStatus === 'delivered' ? 'DELIVERED' : 'GROUP',
      preservedStatusParam: rawStatus,
      serviceStatus: rawStatus,
      headingLabel: labelMap[rawStatus] ?? 'Filtered',
    };
  }

  return {
    activeTab: 'PENDING',
    preservedStatusParam: 'PENDING',
    serviceStatus: 'PENDING',
    headingLabel: 'Pending',
  };
}

function getCustomerDisplay(user: SerializedOrder['user']): {
  name: string;
  email: string;
} {
  if (typeof user === 'object' && user !== null) {
    return {
      name: user.name || 'Customer',
      email: user.email || '',
    };
  }
  return {
    name: 'Customer',
    email: user || '',
  };
}

function countOrderItems(items: SerializedOrder['items']): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

function AdminOrdersSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading orders table">
      <div className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-8 w-36" />
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <Skeleton className="h-5 w-full" />
        </div>
        <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3">
          <Skeleton className="h-9 w-full sm:max-w-md" />
        </div>
        <div className="space-y-2 p-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const authResult = await requirePageAdmin('/admin/orders');
  if (!authResult.authorized) {
    return <AccessDenied userEmail={authResult.user.email} />;
  }

  const rawParams = await searchParams;
  const rawStatus = readSingleParam(rawParams, 'status');
  const search = readSingleParam(rawParams, 'search') ?? '';
  const page = parsePage(readSingleParam(rawParams, 'page'));

  const statusInfo = resolveStatusFilter(rawStatus);

  const result = await listAdminOrders({
    status: statusInfo.serviceStatus,
    search: search || undefined,
    page,
    limit: 15,
  });

  const startCount =
    result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const endCount = Math.min(result.page * result.limit, result.total);

  return (
    <div>
      <header className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Orders
          </h1>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 tabular-nums">
            {result.total} {result.total === 1 ? 'order' : 'orders'}
          </span>
          <span className="text-xs text-slate-500 tabular-nums">
            {result.total === 0
              ? `${statusInfo.headingLabel}${search ? ` matching "${search}"` : ''}`
              : `Showing ${startCount} to ${endCount} in ${statusInfo.headingLabel}`}
          </span>
        </div>

        <Link
          href="/admin"
          className="inline-flex h-8 shrink-0 items-center self-start rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 sm:self-auto"
        >
          Back to Dashboard
        </Link>
      </header>

      <section
        aria-label="Order queue"
        className="overflow-hidden rounded-lg border border-slate-200 bg-white"
      >
        <AdminOrderFilters
          key={search}
          activeTab={statusInfo.activeTab}
          preservedStatusParam={statusInfo.preservedStatusParam}
          currentSearch={search}
        />

        {result.items.length === 0 ? (
          <EmptyState
            surface="borderless"
            icon={<ClipboardList className="h-5 w-5" />}
            iconClassName="border-slate-200 bg-slate-50 text-slate-500 shadow-none"
            title={
              search
                ? 'No matching orders found'
                : `No ${statusInfo.headingLabel.toLowerCase()} orders`
            }
            description={
              search
                ? `No orders matched "${search}" in the ${statusInfo.headingLabel} view.`
                : `There are currently no orders with ${statusInfo.headingLabel} status.`
            }
            action={
              statusInfo.activeTab !== 'ALL' || search ? (
                <Link
                  href="/admin/orders?status=ALL"
                  className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
                >
                  View All Orders
                </Link>
              ) : undefined
            }
            className="py-12"
          />
        ) : (
          <div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Order #
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Customer
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Placed
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Items
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Total
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Status
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {result.items.map((order) => {
                    const customer = getCustomerDisplay(order.user);
                    const itemCount = countOrderItems(order.items);

                    return (
                      <tr
                        key={order.id}
                        className="transition-colors duration-150 even:bg-slate-50/40 hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-mono text-xs font-semibold text-slate-900 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="max-w-[220px] px-4 py-3">
                          <p className="truncate font-medium text-slate-900">
                            {customer.name}
                          </p>
                          {customer.email ? (
                            <p
                              title={customer.email}
                              className="truncate text-xs text-slate-500"
                            >
                              {customer.email}
                            </p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 tabular-nums">
                          {formatDateTime(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700 tabular-nums">
                          {itemCount}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900 tabular-nums">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <OrderStatusBadge status={order.status} size="sm" />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                          >
                            <span>Manage</span>
                            <ArrowRight
                              className="h-3 w-3 text-slate-500"
                              aria-hidden="true"
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              attached
              page={result.page}
              totalPages={result.totalPages}
              basePath="/admin/orders"
              searchParams={{
                status: statusInfo.preservedStatusParam,
                ...(search ? { search } : {}),
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<AdminOrdersSkeleton />}>
      <AdminOrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
