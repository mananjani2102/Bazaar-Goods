import Link from 'next/link';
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
  >;
}

export function OrderStatsGrid({ stats }: OrderStatsGridProps) {
  const cards = [
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      caption: 'All recorded orders',
      href: '/admin/orders?status=all',
      highlight: false,
    },
    {
      label: 'Pending',
      value: stats.pendingOrders,
      caption: 'Awaiting confirmation',
      href: '/admin/orders?status=PENDING',
      highlight: stats.pendingOrders > 0,
    },
    {
      label: 'Confirmed / Shipped',
      value: stats.inProgressOrders,
      caption: 'Active fulfillment',
      href: '/admin/orders?status=CONFIRMED',
      highlight: false,
    },
    {
      label: 'Delivered',
      value: stats.deliveredOrders,
      caption: 'Completed COD orders',
      href: '/admin/orders?status=DELIVERED',
      highlight: false,
    },
    {
      label: 'Cancelled / Rejected',
      value: stats.cancelledOrRejectedOrders,
      caption: 'Closed without delivery',
      href: '/admin/orders?status=cancelled',
      highlight: false,
    },
    {
      label: 'Return Requests',
      value: stats.returnRequestedOrders,
      caption: 'Waiting for action',
      href: '/admin/orders?status=RETURN_REQUESTED',
      highlight: stats.returnRequestedOrders > 0,
    },
  ];

  return (
    <section
      aria-labelledby="order-stats-section-heading"
      className="space-y-2.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="order-stats-section-heading"
          className="text-xs font-semibold uppercase tracking-wider text-secondary"
        >
          Order Pipeline
        </h2>
        <Link
          href="/admin/orders"
          className="text-xs font-medium text-accent hover:underline"
        >
          Open order queue
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={cn(
              'group rounded-md border bg-background px-3.5 py-3 transition-colors duration-150 hover:border-[#9CA3AF] hover:bg-surface',
              card.highlight ? 'border-[#D97706]' : 'border-[#D5D9DF]'
            )}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              {card.label}
            </p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-foreground tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-[11px] text-secondary group-hover:text-foreground">
              {card.caption}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
