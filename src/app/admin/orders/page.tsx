import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardList } from 'lucide-react';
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-5 w-32" />
      </div>
      <Skeleton className="h-24 w-full" />
      <div className="space-y-2 rounded-md border border-[#D5D9DF] bg-background p-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DF] pb-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Orders
          </h1>
          <p className="text-xs text-secondary">
            {result.total === 0
              ? `No orders in ${statusInfo.headingLabel}${search ? ` matching "${search}"` : ''}.`
              : `Showing ${startCount} to ${endCount} of ${result.total} ${result.total === 1 ? 'order' : 'orders'} (${statusInfo.headingLabel}).`}
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded border border-[#D5D9DF] bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Back to Dashboard
        </Link>
      </div>

      <AdminOrderFilters
        key={search}
        activeTab={statusInfo.activeTab}
        preservedStatusParam={statusInfo.preservedStatusParam}
        currentSearch={search}
      />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-5 w-5" />}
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
                className="inline-flex h-9 items-center rounded border border-[#D5D9DF] bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
              >
                View All Orders
              </Link>
            ) : undefined
          }
          className="rounded-md border-[#D5D9DF] bg-background py-10"
        />
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-md border border-[#D5D9DF] bg-background">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="border-b border-[#D5D9DF] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-secondary">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Order Number
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Items
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Total
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {result.items.map((order) => {
                  const customer = getCustomerDisplay(order.user);
                  const itemCount = countOrderItems(order.items);

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors duration-150 hover:bg-[#F8F9FA]"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-mono text-xs font-semibold text-foreground hover:text-accent hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-foreground">
                          {customer.name}
                        </p>
                        {customer.email ? (
                          <p className="text-[11px] text-secondary">
                            {customer.email}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs text-secondary tabular-nums">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right text-foreground tabular-nums">
                        {itemCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold text-foreground tabular-nums">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <OrderStatusBadge status={order.status} size="sm" />
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex h-7 items-center rounded border border-[#D5D9DF] bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            basePath="/admin/orders"
            searchParams={{
              status: statusInfo.preservedStatusParam,
              ...(search ? { search } : {}),
            }}
            className="border-[#D5D9DF] pt-4"
          />
        </div>
      )}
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
