import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { ClearLocalCartOnMount } from '@/components/orders/ClearLocalCartOnMount';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { isAppError } from '@/lib/errors';
import { getOrderByIdForActor } from '@/lib/services/order.service';
import type { SerializedOrder } from '@/types';

export const metadata: Metadata = {
  title: 'Order Confirmed',
  description: 'Your Cash on Delivery order confirmation and receipt.',
  robots: { index: false, follow: false },
};

function OrderSuccessSkeleton() {
  return (
    <div
      className="my-6 mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#E6E3DB] bg-white"
      aria-label="Loading order confirmation"
    >
      <div className="flex items-start gap-4 border-b border-[#C4DDD0] bg-[#EAF3EE] px-6 py-6">
        <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="h-7 w-44" />
        </div>
      </div>

      <div className="space-y-6 p-6">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <div className="rounded-md border border-[#E6E3DB] p-4">
            <div className="flex items-center gap-3.5">
              <Skeleton className="h-12 w-12 shrink-0 rounded-md" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-24 w-full rounded-md" />
        </div>

        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-28 w-full rounded-md" />
        </div>

        <div className="flex flex-col gap-3 border-t border-[#EFECE6] pt-6 sm:flex-row">
          <Skeleton className="h-11 w-full rounded-md sm:h-10 sm:w-32" />
          <Skeleton className="h-11 w-full rounded-md sm:h-10 sm:w-44" />
        </div>
      </div>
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

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <ClearLocalCartOnMount />

      <div className="my-6 mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
        <div className="flex items-start gap-4 border-b border-[#C4DDD0] bg-[#EAF3EE] px-6 py-6">
          <CheckCircle2
            className="mt-0.5 h-7 w-7 shrink-0 text-[#1B4332]"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#151513] sm:text-2xl">
              Order placed
            </h1>
            <p className="text-sm leading-6 text-[#55534C]">
              Your Cash on Delivery order has been received and is awaiting
              confirmation.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-medium text-[#55534C]">
                Order Number
              </span>
              <span className="inline-flex items-center rounded border border-[#C4DDD0] bg-white px-2.5 py-1 font-mono text-sm font-semibold text-[#151513]">
                {order.orderNumber}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <section aria-labelledby="success-items-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="success-items-heading"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534C]"
              >
                Items ordered ({totalItems})
              </h2>
              <span className="text-xs text-[#55534C] tabular-nums">
                Placed {formatDateTime(order.createdAt)}
              </span>
            </div>

            <ul
              className="mt-3 divide-y divide-[#EFECE6] rounded-md border border-[#E6E3DB]"
              aria-label="Ordered items"
            >
              {order.items.map((item, index) => (
                <li
                  key={`${item.product}-${item.variant}-${index}`}
                  className="flex items-center gap-3.5 px-4 py-3"
                >
                  <div className="h-12 w-12 shrink-0">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      name={item.name}
                      sizes="48px"
                      className="h-12 w-12 border-[#E6E3DB]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#151513]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#55534C] tabular-nums">
                      {item.variant || 'Standard'} · Qty {item.quantity} ×{' '}
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-[#151513] tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="success-address-heading">
            <h2
              id="success-address-heading"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534C]"
            >
              Delivery address
            </h2>
            <address className="mt-3 space-y-1 rounded-md border border-[#E6E3DB] bg-[#FAF9F6] px-4 py-3.5 text-sm not-italic">
              <p className="font-semibold text-[#151513]">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-xs text-[#55534C] tabular-nums">
                {order.shippingAddress.phone}
              </p>
              <p className="pt-1 leading-relaxed text-[#151513]">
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

          <section aria-labelledby="success-payment-heading">
            <h2
              id="success-payment-heading"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[#55534C]"
            >
              Payment summary
            </h2>
            <dl className="mt-3 space-y-2.5 rounded-md border border-[#E6E3DB] bg-white px-4 py-3.5 text-sm">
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
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#55534C]">Status</dt>
                <dd>
                  <OrderStatusBadge status={order.status} size="sm" showDot />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[#EFECE6] pt-3 text-base font-semibold text-[#151513]">
                <dt>Total payable on delivery</dt>
                <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </section>

          <div className="flex flex-col gap-3 border-t border-[#EFECE6] pt-6 sm:flex-row sm:items-center">
            <Link
              href={`/orders/${order.id}`}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10 sm:w-auto"
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>View Order</span>
            </Link>
            <Link
              href="/products"
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#CFCBC0] bg-white px-5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#151513] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10 sm:w-auto"
            >
              <span>Continue Shopping</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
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
