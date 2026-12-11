import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { OrderAndOverviewStats } from '@/lib/services/stats.service';

export interface OrderStatsGridProps {
  stats: Pick<
    OrderAndOverviewStats,
    | 'totalOrders'
    | 'pendingOrders'
    | 'inProgressOrders'
    | 'deliveredOrders'
    | 'cancelledOrRejectedOrders'
    | 'returnRequestedOrders'
    | 'totalProducts'
    | 'totalCustomers'
  >;
}

export function OrderStatsGrid({ stats }: OrderStatsGridProps) {
  const cards = [
    {
      label: 'Pending',
      value: stats.pendingOrders,
      caption: 'Awaiting confirmation',
      href: '/admin/orders?status=PENDING',
      accentClass:
        stats.pendingOrders > 0 ? 'border-l-2 border-l-amber-600' : '',
    },
    {
      label: 'In Progress',
      value: stats.inProgressOrders,
      caption: 'Confirmed + Shipped',
      href: '/admin/orders?status=CONFIRMED',
      accentClass: '',
    },
    {
      label: 'Delivered',
      value: stats.deliveredOrders,
      caption: 'Completed COD',
      href: '/admin/orders?status=DELIVERED',
      accentClass: '',
    },
    {
      label: 'Return Requests',
      value: stats.returnRequestedOrders,
      caption: 'Needs review',
      href: '/admin/orders?status=RETURN_REQUESTED',
      accentClass:
        stats.returnRequestedOrders > 0 ? 'border-l-2 border-l-rose-600' : '',
    },
    {
      label: 'Cancelled / Rejected',
      value: stats.cancelledOrRejectedOrders,
      caption: 'Closed orders',
      href: '/admin/orders?status=CANCELLED',
      accentClass: '',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      caption: 'All recorded',
      href: '/admin/orders?status=ALL',
      accentClass: '',
    },
  ];

  return (
    <section
      aria-labelledby="order-stats-section-heading"
      className="space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="order-stats-section-heading"
          className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
        >
          Order Pipeline &amp; Catalog
        </h2>
        <Link
          href="/admin/orders?status=ALL"
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:text-slate-900 hover:underline"
        >
          <span>Open order queue</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={cn(
              'group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3.5 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50/70',
              card.accentClass
            )}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">
                {card.label}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-colors duration-150 group-hover:text-slate-900"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{card.caption}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <Link
          href="/admin/products"
          className="group flex items-center justify-between gap-4 px-4 py-2.5 transition-colors duration-150 hover:bg-slate-50/80"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="text-xs font-medium text-slate-600">
              Total Active Products
            </span>
            <span className="text-base font-semibold text-slate-900 tabular-nums">
              {stats.totalProducts}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition-colors duration-150 group-hover:text-slate-900">
            <span>Manage catalog</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <div className="flex items-center justify-between gap-4 px-4 py-2.5">
          <div className="flex items-baseline gap-2.5">
            <span className="text-xs font-medium text-slate-600">
              Registered Customers
            </span>
            <span className="text-base font-semibold text-slate-900 tabular-nums">
              {stats.totalCustomers}
            </span>
          </div>
          <span className="text-[11px] text-slate-500">Customer accounts</span>
        </div>
      </div>
    </section>
  );
}
