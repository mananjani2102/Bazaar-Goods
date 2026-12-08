import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, MapPin, Package, User } from 'lucide-react';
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
import { getOrderByIdForActor } from '@/lib/services/order.service';
import type { SerializedOrder } from '@/types';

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

function AdminOrderDetailSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading order details">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-28 w-full" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-44 w-full" />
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

  const customer = getCustomerDisplay(order.user);
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Orders</span>
        </Link>
      </div>

      <section className="space-y-4 rounded-md border border-[#D5D9DF] bg-background p-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-base font-semibold text-foreground">
                {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} size="md" />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary">
              <span>Created: {formatDateTime(order.createdAt)}</span>
              {order.deliveredAt ? (
                <span>Delivered: {formatDateTime(order.deliveredAt)}</span>
              ) : null}
              <span>
                Payment:{' '}
                {order.paymentMethod === 'COD'
                  ? 'Cash on Delivery'
                  : order.paymentMethod}
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              Order Total
            </p>
            <p className="text-lg font-semibold text-foreground tabular-nums">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
            Order Actions
          </p>
          <AdminOrderActions
            orderId={order.id}
            orderNumber={order.orderNumber}
            status={order.status}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-md border border-[#D5D9DF] bg-background">
          <div className="flex items-center gap-2 border-b border-[#D5D9DF] bg-[#F8F9FA] px-4 py-2.5">
            <User className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Customer Information
            </h2>
          </div>
          <dl className="space-y-2 p-4 text-[13px]">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-secondary">Name</dt>
              <dd className="font-medium text-foreground">{customer.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-secondary">Email</dt>
              <dd className="font-medium text-foreground">
                {customer.email || 'Not available'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-md border border-[#D5D9DF] bg-background">
          <div className="flex items-center gap-2 border-b border-[#D5D9DF] bg-[#F8F9FA] px-4 py-2.5">
            <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Shipping Address
            </h2>
          </div>
          <div className="space-y-1 p-4 text-[13px]">
            <p className="font-semibold text-foreground">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-secondary">{order.shippingAddress.phone}</p>
            <p className="pt-1 text-foreground">
              {order.shippingAddress.addressLine}
            </p>
            <p className="text-foreground">
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.pincode}
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-md border border-[#D5D9DF] bg-background">
        <div className="flex items-center justify-between gap-2 border-b border-[#D5D9DF] bg-[#F8F9FA] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Package className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Ordered Items ({totalItems}{' '}
              {totalItems === 1 ? 'unit' : 'units'})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="border-b border-[#D5D9DF] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-secondary">
              <tr>
                <th scope="col" className="px-4 py-2.5">
                  Product
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Variant
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Unit Price
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Quantity
                </th>
                <th scope="col" className="px-4 py-2.5 text-right">
                  Line Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {order.items.map((item, index) => (
                <tr key={`${item.product}-${item.variant}-${index}`}>
                  <td className="px-4 py-2.5">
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
                        className="font-medium text-foreground hover:text-accent hover:underline"
                      >
                        {item.name}
                      </Link>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs text-secondary">
                    {item.variant || 'Standard'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right text-foreground tabular-nums">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right text-foreground tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold text-foreground tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-[#D5D9DF] bg-[#F8F9FA] text-[13px]">
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-2 text-right text-xs font-medium text-secondary"
                >
                  Subtotal
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right font-medium text-foreground tabular-nums">
                  {formatCurrency(order.subtotal)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-2 text-right text-xs font-medium text-secondary"
                >
                  Shipping Fee
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right font-medium text-foreground tabular-nums">
                  {order.shippingFee === 0
                    ? 'Free'
                    : formatCurrency(order.shippingFee)}
                </td>
              </tr>
              <tr className="border-t border-[#D5D9DF]">
                <td
                  colSpan={4}
                  className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-foreground"
                >
                  Total (Cash on Delivery)
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right text-sm font-semibold text-foreground tabular-nums">
                  {formatCurrency(order.total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="rounded-md border border-[#D5D9DF] bg-background">
        <div className="flex items-center gap-2 border-b border-[#D5D9DF] bg-[#F8F9FA] px-4 py-2.5">
          <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Status Timeline
          </h2>
        </div>
        <div className="p-4">
          <OrderTimeline statusHistory={order.statusHistory} showActorName />
        </div>
      </section>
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
