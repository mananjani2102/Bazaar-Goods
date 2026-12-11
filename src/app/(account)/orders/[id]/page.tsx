import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Clock,
  MapPin,
  Package,
} from 'lucide-react';
import { OrderProgressStepper } from '@/components/orders/OrderProgressStepper';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { OrderTimeline } from '@/components/orders/OrderTimeline';
import { UserOrderActions } from '@/components/orders/UserOrderActions';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { isAppError } from '@/lib/errors';
import { getOrderByIdForActor } from '@/lib/services/order.service';
import type { SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Order Details',
  description:
    'Review ordered items, delivery address, status timeline, and order actions.',
  robots: { index: false, follow: false },
};

function OrderDetailsSkeleton() {
  return (
    <div aria-label="Loading order details">
      <Skeleton className="h-5 w-36" />

      <div className="mt-4 rounded-lg border border-[#E6E3DB] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-11 w-full rounded-md sm:h-10 sm:w-36" />
        </div>

        <div className="mt-6 border-t border-[#EFECE6] pt-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
            <div className="border-b border-[#EFECE6] px-6 py-4">
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="divide-y divide-[#EFECE6]">
              <div className="flex items-start gap-4 px-6 py-4">
                <Skeleton className="h-16 w-16 shrink-0 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="flex items-start gap-4 px-6 py-4">
                <Skeleton className="h-16 w-16 shrink-0 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
            <div className="border-b border-[#EFECE6] px-6 py-4">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="space-y-4 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
            <div className="border-b border-[#EFECE6] px-6 py-4">
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="space-y-3 p-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-5 w-full" />
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
            <div className="border-b border-[#EFECE6] px-6 py-4">
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="space-y-2 p-6">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-44" />
            </div>
          </div>
        </div>
      </div>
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
  const canReviewItems = order.status === 'DELIVERED';

  return (
    <div>
      <div>
        <Link
          href="/orders"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#55534C] transition-colors duration-150 hover:text-[#151513] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Orders</span>
        </Link>
      </div>

      <section
        aria-label="Order summary and tracking status"
        className="mt-4 rounded-lg border border-[#E6E3DB] bg-white p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-xl font-semibold tracking-tight text-[#151513]">
                {order.orderNumber}
              </h1>
              <OrderStatusBadge status={order.status} size="md" showDot />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#55534C] tabular-nums">
              <span>Placed on {formatDateTime(order.createdAt)}</span>
              {order.deliveredAt ? (
                <>
                  <span aria-hidden="true" className="text-[#CFCBC0]">
                    ·
                  </span>
                  <span>Delivered on {formatDateTime(order.deliveredAt)}</span>
                </>
              ) : null}
            </div>
          </div>

          <UserOrderActions
            orderId={order.id}
            orderNumber={order.orderNumber}
            status={order.status}
            deliveredAt={order.deliveredAt}
          />
        </div>

        <div className="mt-6 border-t border-[#EFECE6] pt-6">
          <OrderProgressStepper
            status={order.status}
            statusHistory={order.statusHistory}
          />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section
            aria-labelledby="items-ordered-heading"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex items-center gap-2 border-b border-[#EFECE6] px-6 py-4">
              <Package
                className="h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <h2
                id="items-ordered-heading"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Items ordered ({totalItems})
              </h2>
            </div>

            <ul className="divide-y divide-[#EFECE6]" aria-label="Ordered items">
              {order.items.map((item, index) => (
                <li
                  key={`${item.product}-${item.variant}-${index}`}
                  className="flex items-start gap-4 px-6 py-4"
                >
                  <div className="h-16 w-16 shrink-0">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      name={item.name}
                      sizes="64px"
                      className="h-16 w-16 border-[#E6E3DB]"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      href={`/products/${item.product}`}
                      className="block text-sm font-semibold text-[#151513] transition-colors duration-150 hover:text-[#1B4332] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                    >
                      {item.name}
                    </Link>

                    <p className="text-xs text-[#55534C]">
                      Variant: {item.variant || 'Standard'}
                    </p>

                    <p className="text-xs text-[#55534C] tabular-nums">
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>

                    {canReviewItems ? (
                      <div className="pt-1">
                        <Link
                          href={`/products/${item.product}#reviews`}
                          className="group inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] transition-colors duration-150 hover:text-[#133124] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                        >
                          <span>Write a review</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    ) : null}
                  </div>

                  <p className="shrink-0 text-right text-sm font-semibold text-[#151513] tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="status-history-heading"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex items-center gap-2 border-b border-[#EFECE6] px-6 py-4">
              <Clock
                className="h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <h2
                id="status-history-heading"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Status history
              </h2>
            </div>
            <div className="p-6">
              <OrderTimeline statusHistory={order.statusHistory} />
            </div>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section
            aria-labelledby="payment-totals-heading"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex items-center gap-2 border-b border-[#EFECE6] px-6 py-4">
              <Banknote
                className="h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <h2
                id="payment-totals-heading"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Payment &amp; totals
              </h2>
            </div>

            <div className="p-6">
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#55534C]">Subtotal</dt>
                  <dd className="font-medium text-[#151513] tabular-nums">
                    {formatCurrency(order.subtotal)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#55534C]">Shipping</dt>
                  <dd
                    className={
                      order.shippingFee === 0
                        ? 'font-medium text-[#15573B]'
                        : 'font-medium text-[#151513] tabular-nums'
                    }
                  >
                    {order.shippingFee === 0
                      ? 'Free'
                      : formatCurrency(order.shippingFee)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#EFECE6] pt-3 text-base font-semibold text-[#151513]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
                </div>
              </dl>

              <p className="mt-4 border-t border-[#EFECE6] pt-3.5 text-xs text-[#55534C]">
                Payment Method:{' '}
                <span className="font-medium text-[#151513]">
                  {order.paymentMethod === 'COD'
                    ? 'Cash on Delivery'
                    : order.paymentMethod}
                </span>
              </p>
            </div>
          </section>

          <section
            aria-labelledby="delivery-address-heading"
            className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
          >
            <div className="flex items-center gap-2 border-b border-[#EFECE6] px-6 py-4">
              <MapPin
                className="h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <h2
                id="delivery-address-heading"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Delivery address
              </h2>
            </div>

            <address className="space-y-1 p-6 text-sm not-italic">
              <p className="font-semibold text-[#151513]">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-[#55534C] tabular-nums">
                {order.shippingAddress.phone}
              </p>
              <p className="pt-2 leading-relaxed text-[#151513]">
                {order.shippingAddress.addressLine}
              </p>
              <p className="text-[#151513]">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                <span className="tabular-nums">
                  {order.shippingAddress.pincode}
                </span>
              </p>
            </address>
          </section>
        </div>
      </div>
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
