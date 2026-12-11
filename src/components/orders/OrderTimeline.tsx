import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/date-ranges';
import { ORDER_STATUS_META } from '@/lib/order-status';
import type { OrderStatus, OrderStatusHistoryEntry } from '@/types';

export interface OrderTimelineProps {
  statusHistory: OrderStatusHistoryEntry[];
  showActorName?: boolean;
}

const STATUS_DOT_STYLES: Record<
  OrderStatus,
  { ringClassName: string; dotClassName: string }
> = {
  PENDING: {
    ringClassName: 'border-[#EED8A8] bg-[#FDF6E8]',
    dotClassName: 'bg-[#9A5B0C]',
  },
  CONFIRMED: {
    ringClassName: 'border-[#C4D8EC] bg-[#EEF4FA]',
    dotClassName: 'bg-[#1C4B76]',
  },
  SHIPPED: {
    ringClassName: 'border-[#C4DDD0] bg-[#EAF3EE]',
    dotClassName: 'bg-[#1B4332]',
  },
  DELIVERED: {
    ringClassName: 'border-[#C5E0D1] bg-[#ECF5F0]',
    dotClassName: 'bg-[#15573B]',
  },
  CANCELLED: {
    ringClassName: 'border-[#DCD9D0] bg-[#F3F1EC]',
    dotClassName: 'bg-[#494740]',
  },
  REJECTED: {
    ringClassName: 'border-[#F0C4C6] bg-[#FCEEEE]',
    dotClassName: 'bg-[#9B2226]',
  },
  RETURN_REQUESTED: {
    ringClassName: 'border-[#EED8A8] bg-[#FDF6E8]',
    dotClassName: 'bg-[#9A5B0C]',
  },
  RETURNED: {
    ringClassName: 'border-[#DCD9D0] bg-[#F3F1EC]',
    dotClassName: 'bg-[#494740]',
  },
  RETURN_REJECTED: {
    ringClassName: 'border-[#F0C4C6] bg-[#FCEEEE]',
    dotClassName: 'bg-[#9B2226]',
  },
};

function formatActorLabel(
  changedBy: string,
  role: OrderStatusHistoryEntry['role'],
  showActorName: boolean
): string {
  const roleLabel = role === 'ADMIN' ? 'Store Admin' : 'Customer';
  const trimmedName = changedBy.trim();
  const isReadableName =
    showActorName &&
    trimmedName.length > 0 &&
    trimmedName !== 'Unknown user' &&
    !/^[a-f0-9]{24}$/i.test(trimmedName);

  return isReadableName ? `${trimmedName} (${roleLabel})` : roleLabel;
}

export function OrderTimeline({
  statusHistory,
  showActorName = false,
}: OrderTimelineProps) {
  const orderedHistory = [...statusHistory].sort((a, b) => {
    const timeA = new Date(a.changedAt).getTime();
    const timeB = new Date(b.changedAt).getTime();
    if (Number.isNaN(timeA) || Number.isNaN(timeB)) {
      return 0;
    }
    return timeA - timeB;
  });

  if (orderedHistory.length === 0) {
    return (
      <p className="text-sm text-[#55534C]">
        No status updates have been recorded yet.
      </p>
    );
  }

  return (
    <ol aria-label="Order status timeline">
      {orderedHistory.map((entry, index) => {
        const meta = ORDER_STATUS_META[entry.status];
        const dotStyle = STATUS_DOT_STYLES[entry.status];
        const isLast = index === orderedHistory.length - 1;
        const actorLabel = formatActorLabel(
          entry.changedBy,
          entry.role,
          showActorName
        );
        const noteText = entry.note?.trim();

        return (
          <li
            key={`${entry.status}-${entry.changedAt}-${index}`}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {!isLast ? (
              <span
                aria-hidden="true"
                className="absolute top-[22px] -bottom-0.5 left-[9.5px] w-px bg-[#E6E3DB]"
              />
            ) : null}

            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                dotStyle.ringClassName
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  dotStyle.dotClassName
                )}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#151513]">
                    {meta.label}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium leading-4',
                      entry.role === 'ADMIN'
                        ? 'border-[#C4DDD0] bg-[#EAF3EE] text-[#1B4332]'
                        : 'border-[#E6E3DB] bg-[#FAF9F6] text-[#55534C]'
                    )}
                  >
                    {actorLabel}
                  </span>
                </div>

                <time
                  dateTime={entry.changedAt}
                  className="text-xs text-[#55534C] tabular-nums"
                >
                  {formatDateTime(entry.changedAt)}
                </time>
              </div>

              {noteText ? (
                <p className="mt-2 border-l-2 border-[#CFCBC0] bg-[#FAF9F6] px-3 py-2 text-xs leading-5 text-[#55534C]">
                  {noteText}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
