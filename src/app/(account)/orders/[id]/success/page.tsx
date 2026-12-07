import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  MapPin,
  Package,
} from 'lucide-react';
import { ClearLocalCartOnMount } from '@/components/orders/ClearLocalCartOnMount';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { APP_TIMEZONE, formatCurrency } from '@/lib/config';
import { isAppError } from '@/lib/errors';
import { getOrderByIdForActor } from '@/lib/services/order.service';
import type { OrderStatus, SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Order Confirmed',
  description: 'Your Cash on Delivery order confirmation and summary.',
  robots: { index: false, follow: false },
};

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; variant: BadgeVariant }
> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  CONFIRMED: { label: 'Confirmed', variant: 'info' },
  SHIPPED: { label: 'Shipped', variant: 'info' },
  DELIVERED: { label: 'Delivered', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'neutral' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  RETURN_REQUESTED: { label: 'Return Requested', variant: 'warning' },
  RETURNED: { label: 'Returned', variant: 'neutral' },
  RETURN_REJECTED: { label: 'Return Rejected', variant: 'danger' },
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

function OrderSuccessSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading order confirmation">
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser(`/orders/${id}/success`);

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

  const statusMeta = ORDER_STATUS_META[order.status] ?? {
    label: order.status,
    variant: 'neutral' as BadgeVariant,
  };
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-6">
      <ClearLocalCartOnMount />

      <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#BBF7D0] bg-background text-[#166534]"
              aria-hidden="true"
            >
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                Order placed
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Thank you for your order
              </h1>
              <p className="text-sm text-secondary">
                Order{' '}
                <span className="font-semibold text-foreground">
                  {order.orderNumber}
                </span>{' '}
                has been received and is awaiting confirmation.
              </p>
            </div>
          </div>

          <Badge variant={statusMeta.variant} size="md">
            {statusMeta.label}
          </Badge>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>View Order</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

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
                <dt className="text-secondary">Status</dt>
                <dd>
                  <Badge variant={statusMeta.variant} size="sm">
                    {statusMeta.label}
                  </Badge>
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
          <CardTitle>
            Items Ordered ({totalItems}{' '}
            {totalItems === 1 ? 'item' : 'items'})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="divide-y divide-border" aria-label="Ordered items">
            {order.items.map((item, index) => (
              <li
                key={`${item.product}-${item.variant}-${index}`}
                className="flex items-start gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="w-16 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    name={item.name}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {item.name}
                  </p>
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
    </div>
  );
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<OrderSuccessSkeleton />}>
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
