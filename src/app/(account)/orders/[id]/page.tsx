import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Banknote, Clock, MapPin, Package } from 'lucide-react';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { UserOrderActions } from '@/components/orders/UserOrderActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { APP_TIMEZONE, formatCurrency } from '@/lib/config';
import { isAppError } from '@/lib/errors';
import { getOrderByIdForActor } from '@/lib/services/order.service';
import type { SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Order Details',
  description:
    'Review ordered items, delivery address, status timeline, and order actions.',
  robots: { index: false, follow: false },
};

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

function OrderDetailsSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading order details">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/orders/${id}`);

  let order: SerializedOrder;
  try {
    order = await getOrderByIdForActor(id, {
      id: user.id,
      role: user.role,
    });
  } catch (error) {
    if (isAppError(error) && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Orders</span>
        </Link>
      </div>

      <Card>
        <CardContent className="space-y-4 py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Order {order.orderNumber}
              </h1>
              <p className="text-sm text-secondary">
                Placed on {formatOrderDate(order.createdAt)}
              </p>
              {order.deliveredAt ? (
                <p className="text-sm text-secondary">
                  Delivered on {formatOrderDate(order.deliveredAt)}
                </p>
              ) : null}
            </div>

            <OrderStatusBadge status={order.status} size="md" />
          </div>

          <UserOrderActions
            orderId={order.id}
            orderNumber={order.orderNumber}
            status={order.status}
            deliveredAt={order.deliveredAt}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Banknote className="h-4 w-4 text-accent" aria-hidden="true" />
              <CardTitle>Order Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Order number</dt>
                <dd className="font-semibold text-foreground">
                  {order.orderNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Placed on</dt>
                <dd className="font-medium text-foreground">
                  {formatOrderDate(order.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Payment method</dt>
                <dd className="font-medium text-foreground">
                  {order.paymentMethod === 'COD'
                    ? 'Cash on Delivery'
                    : order.paymentMethod}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Status</dt>
                <dd>
                  <OrderStatusBadge status={order.status} size="sm" />
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
              <CardTitle>Shipping Address</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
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
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-accent" aria-hidden="true" />
            <CardTitle>
              Items Ordered ({totalItems}{' '}
              {totalItems === 1 ? 'item' : 'items'})
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="divide-y divide-border" aria-label="Ordered items">
            {order.items.map((item, index) => (
              <li
                key={`${item.product}-${item.variant}-${index}`}
                className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="w-16 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    name={item.name}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/products/${item.product}`}
                    className="text-sm font-medium text-foreground hover:text-accent hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-secondary">
                    Variant: {item.variant || 'Standard'}
                  </p>
                  <p className="text-xs text-secondary">
                    Qty: {item.quantity} ({formatCurrency(item.price)} each)
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-secondary">Subtotal</dt>
              <dd className="font-medium text-foreground tabular-nums">
                {formatCurrency(order.subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-secondary">Shipping fee</dt>
              <dd className="font-medium text-foreground tabular-nums">
                {order.shippingFee === 0
                  ? 'Free'
                  : formatCurrency(order.shippingFee)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border pt-3 text-base font-semibold text-foreground">
              <dt>Total (Cash on Delivery)</dt>
              <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
            <CardTitle>Status Timeline</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <OrderTimeline statusHistory={order.statusHistory} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<OrderDetailsSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
