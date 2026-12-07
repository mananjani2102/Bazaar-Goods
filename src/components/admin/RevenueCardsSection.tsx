import { connection } from 'next/server';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/config';
import { getRevenueStats } from '@/lib/services/stats.service';

export function RevenueCardsSkeleton() {
  return (
    <section aria-label="Loading revenue summary" className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3.5 w-48" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="rounded-md border border-[#D5D9DF] bg-background px-4 py-3.5"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-6 w-28" />
            <Skeleton className="mt-2 h-3 w-36" />
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Async Server Component that aggregates and streams RevenueEntry totals across
 * Today, Yesterday, This Week (Monday start), and Last Week.
 */
export async function RevenueCardsSection() {
  await connection();
  const revenue = await getRevenueStats();

  const cards = [
    {
      label: "Today's Revenue",
      value: revenue.today,
      caption: 'From 00:00 today to now',
    },
    {
      label: "Yesterday's Revenue",
      value: revenue.yesterday,
      caption: '00:00 to 24:00 yesterday',
    },
    {
      label: "This Week's Revenue",
      value: revenue.thisWeek,
      caption: 'Monday 00:00 to now',
    },
    {
      label: "Last Week's Revenue",
      value: revenue.lastWeek,
      caption: 'Previous Monday through Sunday',
    },
  ];

  return (
    <section aria-labelledby="revenue-section-heading" className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="revenue-section-heading"
          className="text-xs font-semibold uppercase tracking-wider text-secondary"
        >
          Revenue Ledger
        </h2>
        <p className="text-xs text-secondary">
          Sales on delivery minus approved returns ({revenue.timeZone})
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-md border border-[#D5D9DF] bg-background px-4 py-3.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              {card.label}
            </p>
            <p
              className={cn(
                'mt-1.5 text-xl font-semibold tracking-tight tabular-nums',
                card.value < 0 ? 'text-[#B91C1C]' : 'text-foreground'
              )}
            >
              {formatCurrency(card.value)}
            </p>
            <p className="mt-1 text-[11px] text-secondary">{card.caption}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
