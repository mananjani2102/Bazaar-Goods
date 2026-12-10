import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import { AccountAvatar } from '@/components/account/AccountAvatar';
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { formatCurrency } from '@/lib/config';
import { formatDateTime } from '@/lib/date-ranges';
import { getUserAccountOrderSummary } from '@/lib/services/order.service';

export const metadata: Metadata = {
  title: 'Profile',
  description:
    'View your Bazaar Goods account details, order counts, and recent order activity.',
  robots: { index: false, follow: false },
};

async function AccountProfileContent() {
  const user = await requirePageUser('/account');
  const isAdmin = user.role === 'ADMIN';
  const orderSummary = await getUserAccountOrderSummary(user.id, 2);
  const { totalOrders, activeOrders, recentOrders } = orderSummary;

  return (
    <div>
      <header className="space-y-1 border-b border-[#E6E3DB] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
          ACCOUNT OVERVIEW
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#151513] sm:text-3xl">
          Profile
        </h1>
        <p className="text-sm text-[#55534C]">
          Your Bazaar Goods account details and recent activity.
        </p>
      </header>

      <section
        aria-label="Account identity and summary"
        className="mt-6 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFECE6] p-6 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3.5">
            <AccountAvatar name={user.name} image={user.image} />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-[#151513]">
                {user.name}
              </h2>
              <p className="truncate text-sm text-[#55534C]" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0 sm:flex-col sm:items-end lg:flex-row lg:items-center">
            <Badge variant={isAdmin ? 'accent' : 'neutral'} size="md">
              {isAdmin ? 'Administrator' : 'Customer Account'}
            </Badge>
            {isAdmin ? (
              <Link
                href="/admin"
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                <span>Open Admin Panel</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#EFECE6] bg-[#FAF9F6] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Link
            href="/orders"
            className="group block px-6 py-4 transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
              Total Orders
            </p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-xl font-semibold text-[#151513] tabular-nums">
                {totalOrders}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] group-hover:underline">
                <span>View all</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>

          <Link
            href="/orders?status=active"
            className="group block px-6 py-4 transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
              Active Orders
            </p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-xl font-semibold text-[#151513] tabular-nums">
                {activeOrders}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] group-hover:underline">
                <span>View active</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>

          <div className="px-6 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
              Payment Preference
            </p>
            <p className="mt-1.5 text-sm font-semibold leading-7 text-[#151513]">
              Cash on Delivery
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="recent-order-heading" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="recent-order-heading"
            className="text-base font-semibold tracking-tight text-[#151513]"
          >
            {recentOrders.length > 1 ? 'Recent orders' : 'Recent order'}
          </h2>
          {recentOrders.length > 0 ? (
            <Link
              href="/orders"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] transition-colors duration-150 hover:text-[#133124] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              <span>View all orders</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-lg border border-[#E6E3DB] bg-white p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E6E3DB] bg-[#FAF9F6] text-[#55534C]"
                aria-hidden="true"
              >
                <Package className="h-4 w-4" />
              </span>
              <p className="text-sm text-[#55534C]">
                You have not placed an order yet.
              </p>
            </div>
            <Link
              href="/products"
              className="group inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#CFCBC0] bg-white px-3.5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#1B4332] hover:bg-[#FAF9F6] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
            >
              <span>Browse catalog</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white shadow-[var(--shadow-card)]">
            <ul className="divide-y divide-[#EFECE6]" aria-label="Recent orders">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-sm font-semibold text-[#151513] transition-colors duration-150 hover:text-[#1B4332] hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <OrderStatusBadge status={order.status} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm text-[#55534C]">
                      <span className="max-w-full truncate font-medium text-[#151513] sm:max-w-[340px]">
                        {order.primaryItemName}
                      </span>
                      {order.extraItemCount > 0 ? (
                        <span className="shrink-0 text-xs text-[#55534C]">
                          +{order.extraItemCount} more
                        </span>
                      ) : null}
                    </div>

                    <p className="text-xs text-[#55534C] tabular-nums">
                      Placed {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#EFECE6] pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                    <span className="text-sm font-semibold text-[#151513] tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[#CFCBC0] bg-white px-3 text-xs font-medium text-[#151513] transition-colors duration-150 hover:border-[#1B4332] hover:bg-[#FAF9F6] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                    >
                      <span>Track order</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <footer className="mt-8 border-t border-[#E6E3DB] pt-6 text-sm text-[#55534C]">
        Need help with an order or return? Visit{' '}
        <Link
          href="/contact"
          className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:text-[#133124] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
        >
          Contact Support
        </Link>
        .
      </footer>
    </div>
  );
}

function AccountProfileSkeleton() {
  return (
    <div aria-label="Loading account profile">
      <div className="space-y-2 border-b border-[#E6E3DB] pb-6">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFECE6] p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <Skeleton className="h-12 w-12 rounded-md" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-52" />
            </div>
          </div>
          <Skeleton className="h-7 w-32 rounded-md" />
        </div>
        <div className="grid grid-cols-1 divide-y divide-[#EFECE6] bg-[#FAF9F6] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="space-y-2 px-6 py-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-12" />
          </div>
          <div className="space-y-2 px-6 py-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-12" />
          </div>
          <div className="space-y-2 px-6 py-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-32" />
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-24 w-full" />
      </div>

      <div className="mt-8 border-t border-[#E6E3DB] pt-6">
        <Skeleton className="h-4 w-64" />
      </div>
    </div>
  );
}

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<AccountProfileSkeleton />}>
      <AccountProfileContent />
    </Suspense>
  );
}
