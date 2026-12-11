import { connection } from 'next/server';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/config';
import { getRevenueStats } from '@/lib/services/stats.service';

export function RevenueStripSkeleton() {
  return (
    <section aria-label="Loading revenue ledger" className="space-y-2">
      <Skeleton className="h-3.5 w-72" />
      <div className="grid grid-cols-1 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 xl:grid-cols-4">
        <div className="p-4 lg:p-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-2 h-7 w-28" />
        </div>
        <div className="border-t border-slate-200 p-4 sm:border-t-0 sm:border-l lg:p-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-2 h-7 w-28" />
        </div>
        <div className="border-t border-slate-200 p-4 xl:border-t-0 xl:border-l lg:p-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-2 h-7 w-28" />
        </div>
        <div className="border-t border-slate-200 p-4 sm:border-l xl:border-t-0 lg:p-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-2 h-7 w-28" />
        </div>
      </div>
    </section>
  );
}

export const RevenueCardsSkeleton = RevenueStripSkeleton;

/**
 * Async Server Component that aggregates and streams RevenueEntry totals across
 * Today, Yesterday, This Week (Monday start), and Last Week.
 */
export async function RevenueCardsSection() {
  await connection();
  const revenue = await getRevenueStats();

  const cards = [
    {
      label: 'Today',
      value: revenue.today,
      caption: '00:00 to now',
      dividerClass: '',
    },
    {
      label: 'Yesterday',
      value: revenue.yesterday,
      caption: 'Full previous day',
      dividerClass: 'border-t border-slate-200 sm:border-t-0 sm:border-l',
    },
    {
      label: 'This Week',
      value: revenue.thisWeek,
      caption: 'Mon - Today',
      dividerClass: 'border-t border-slate-200 xl:border-t-0 xl:border-l',
    },
    {
      label: 'Last Week',
      value: revenue.lastWeek,
      caption: 'Prev Mon - Sun',
      dividerClass: 'border-t border-slate-200 sm:border-l xl:border-t-0',
    },
  ];

  return (
    <section aria-labelledby="revenue-section-heading" className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="revenue-section-heading"
          className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
        >
          Revenue Ledger (Delivered sales minus approved refunds)
        </h2>
        <span className="text-[11px] font-medium text-slate-600">
          {revenue.timeZone}
        </span>
      </div>

      <div className="grid grid-cols-1 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={cn('p-4 lg:p-5', card.dividerClass)}>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-medium text-slate-600">{card.label}</p>
              <span className="text-[11px] text-slate-500">{card.caption}</span>
            </div>
            <p
              className={cn(
                'mt-1.5 text-2xl font-semibold tracking-tight tabular-nums',
                card.value < 0 ? 'text-red-700' : 'text-slate-900'
              )}
            >
              {formatCurrency(card.value)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
