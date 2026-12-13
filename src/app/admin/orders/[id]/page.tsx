import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Banknote,
  Clock,
  MapPin,
  Package,
  User,
} from 'lucide-react';
import { AdminOrderActions } from '@/components/admin/AdminOrderActions';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { isAppError } from '@/lib/errors';
import {
  getOrderByIdForActor,
  getOrderRevenueEntries,
  type OrderRevenueEntrySummary,
} from '@/lib/services/order.service';
import type { OrderStatus, SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Manage Order',
  description:
    'Inspect customer details, ordered items, status history, and apply allowed order transitions.',
  robots: { index: false, follow: false },
};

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

function buildLedgerGuidance(
  status: OrderStatus,
  orderTotal: number,
  entries: OrderRevenueEntrySummary[]
): string {
  const hasSale = entries.some((entry) => entry.type === 'SALE');
  const hasRefund = entries.some((entry) => entry.type === 'REFUND');

  if (status === 'RETURNED') {
    if (hasSale && hasRefund) {
      return 'Both SALE and REFUND revenue entries are recorded for this returned order.';
    }
    if (hasRefund) {
      return 'A REFUND revenue entry is recorded for this returned order.';
    }
    return 'Returned order. Expected SALE and REFUND ledger entries are not yet present.';
  }

  if (
    status === 'DELIVERED' ||
    status === 'RETURN_REQUESTED' ||
    status === 'RETURN_REJECTED'
  ) {
    if (hasSale && !hasRefund) {
      return 'A SALE revenue entry was recorded on delivery. No REFUND entry has been generated.';
    }
    if (hasSale && hasRefund) {
      return 'SALE and REFUND revenue entries are recorded in the ledger.';
    }
    return 'Order is marked delivered, but no SALE revenue entry was found in the ledger.';
  }

  if (status === 'CANCELLED' || status === 'REJECTED') {
    return 'No SALE or REFUND revenue entry is generated for cancelled or rejected orders.';
  }

  return `No revenue entry recorded yet. A SALE entry of ${formatCurrency(orderTotal)} is generated when marked Delivered.`;
}

function AdminOrderDetailSkeleton() {
  return (
    <div aria-label="Loading order details">
      <div className="space-y-3 border-b border-slate-200 pb-4">
        <Skeleton className="h-4 w-28" />
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      <Skeleton className="mt-4 h-20 w-full rounded-lg" />

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="h-72 w-full rounded-lg" />
          <Skeleton className="h-60 w-full rounded-lg" />
        </div>
        <div className="space-y-6 lg:col-span-4">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const authResult = await requirePageAdmin(`/admin/orders/${id}`);
  if (!authResult.authorized) {
    return <AccessDenied userEmail={authResult.user.email} />;
  }

  let order: SerializedOrder;
  try {
    order = await getOrderByIdForActor(id, {
      id: authResult.user.id,
      role: authResult.user.role,
    });
  } catch (error) {
    if (isAppError(error) && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const revenueEntries = await getOrderRevenueEntries(order.id);
  const netLedgerImpact = revenueEntries.reduce(
    (sum, entry) => sum + entry.amount,
    0
  );
  const ledgerGuidance = buildLedgerGuidance(
    order.status,
    order.total,
    revenueEntries
  );

  const customer = getCustomerDisplay(order.user);
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <header className="border-b border-slate-200 pb-4">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Orders</span>
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-semibold tracking-tight text-slate-900">
                {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} size="md" />
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
              <span>Placed: {formatDateTime(order.createdAt)}</span>
              {order.deliveredAt ? (
                <span>Delivered: {formatDateTime(order.deliveredAt)}</span>
              ) : null}
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Order total
            </p>
            <p className="text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>
      </header>

      <section
        aria-label="Order transition controls"
        className="mt-4 rounded-lg border border-slate-200 bg-white p-4 lg:sticky lg:top-[68px] lg:z-20 lg:shadow-[var(--shadow-card)]"
      >
        <AdminOrderActions
          orderId={order.id}
          orderNumber={order.orderNumber}
          status={order.status}
        />
      </section>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section
            aria-labelledby="order-items-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Package
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <h2
                  id="order-items-heading"
                  className="text-sm font-semibold text-slate-900"
                >
                  Order line items
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {totalItems} {totalItems === 1 ? 'unit' : 'units'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">
                      Product
                    </th>
                    <th scope="col" className="whitespace-nowrap px-4 py-2.5">
                      Variant
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Unit Price
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Qty
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-2.5 text-right"
                    >
                      Line Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {order.items.map((item, index) => (
                    <tr
                      key={`${item.product}-${item.variant}-${index}`}
                      className="transition-colors duration-150 hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 shrink-0">
                            <ProductImage
                              src={item.image}
                              alt={item.name}
                              name={item.name}
                              sizes="44px"
                            />
                          </div>
                          <Link
                            href={`/products/${item.product}`}
                            className="font-medium text-slate-900 hover:underline"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {item.variant || 'Standard'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700 tabular-nums">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900 tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-[13px]">
              <dl className="space-y-1.5 sm:ml-auto sm:max-w-xs">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-xs font-medium text-slate-600">
                    Subtotal
                  </dt>
                  <dd className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(order.subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-xs font-medium text-slate-600">
                    Shipping
                  </dt>
                  <dd className="font-medium text-slate-900 tabular-nums">
                    {order.shippingFee === 0
                      ? 'Free'
                      : formatCurrency(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Total (COD)
                  </dt>
                  <dd className="text-sm font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section
            aria-labelledby="audit-timeline-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Clock
                  className="h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
                <h2
                  id="audit-timeline-heading"
                  className="text-sm font-semibold text-slate-900"
                >
                  Audit timeline
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {order.statusHistory.length}{' '}
                {order.statusHistory.length === 1 ? 'event' : 'events'}
              </span>
            </div>
            <div className="p-4 sm:p-5">
              <OrderTimeline
                statusHistory={order.statusHistory}
                showActorName
                tone="admin"
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section
            aria-labelledby="customer-details-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <User className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2
                id="customer-details-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Customer details
              </h2>
            </div>
            <dl className="divide-y divide-slate-100 px-4 text-[13px]">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 text-xs font-medium text-slate-500">
                  Name
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {customer.name}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 text-xs font-medium text-slate-500">
                  Email
                </dt>
                <dd className="min-w-0 break-all text-right font-medium text-slate-900">
                  {customer.email || 'Not available'}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="shipping-address-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <MapPin className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2
                id="shipping-address-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Shipping address
              </h2>
            </div>
            <dl className="divide-y divide-slate-100 px-4 text-[13px]">
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-xs font-medium text-slate-500">
                  Recipient
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {order.shippingAddress.fullName}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-xs font-medium text-slate-500">
                  Phone
                </dt>
                <dd className="text-right font-medium text-slate-900 tabular-nums">
                  {order.shippingAddress.phone}
                </dd>
              </div>
              <div className="space-y-1 py-3">
                <dt className="text-xs font-medium text-slate-500">Address</dt>
                <dd className="leading-5 text-slate-900">
                  <p>{order.shippingAddress.addressLine}</p>
                  <p className="text-slate-700">
                    {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                    <span className="tabular-nums">
                      {order.shippingAddress.pincode}
                    </span>
                  </p>
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="payment-ledger-heading"
            className="overflow-hidden rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <Banknote
                className="h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
              <h2
                id="payment-ledger-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Payment &amp; ledger impact
              </h2>
            </div>
            <div className="space-y-3 p-4 text-[13px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-500">
                  Payment method
                </span>
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                  {order.paymentMethod}
                </span>
              </div>

              <p className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs leading-5 text-slate-700">
                {ledgerGuidance}
              </p>

              {revenueEntries.length > 0 ? (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Recorded entries
                  </p>
                  <ul className="space-y-2">
                    {revenueEntries.map((entry) => {
                      const isSale = entry.type === 'SALE';
                      const formattedAmount = isSale
                        ? `+${formatCurrency(entry.amount)}`
                        : `-${formatCurrency(Math.abs(entry.amount))}`;

                      return (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span
                              className={
                                isSale
                                  ? 'font-mono font-semibold text-[#15573B]'
                                  : 'font-mono font-semibold text-[#9B2226]'
                              }
                            >
                              {entry.type}
                            </span>
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              {formatDateTime(entry.createdAt)}
                            </p>
                          </div>
                          <span className="font-medium text-slate-900 tabular-nums">
                            {formattedAmount}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-xs font-semibold text-slate-900">
                    <span>Net ledger impact</span>
                    <span className="tabular-nums">
                      {formatCurrency(netLedgerImpact)}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminOrderDetailSkeleton />}>
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
