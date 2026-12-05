import type * as React from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  PackageCheck,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import { APP_TIMEZONE } from '@/lib/config';
import { cn } from '@/lib/cn';
import { ORDER_STATUS_META } from '@/lib/order-status';
import type { OrderStatus, OrderStatusHistoryEntry } from '@/types';
import { OrderStatusBadge } from './OrderStatusBadge';

export interface OrderTimelineProps {
  statusHistory: OrderStatusHistoryEntry[];
  showActorName?: boolean;
}

const STATUS_ICONS: Record<
  OrderStatus,
  React.ComponentType<{ className?: string }>
> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle2,
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
  CANCELLED: Ban,
  REJECTED: XCircle,
  RETURN_REQUESTED: RotateCcw,
  RETURNED: RotateCcw,
  RETURN_REJECTED: XCircle,
};

function formatTimelineDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: APP_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

function formatActorLabel(
  changedBy: string,
  role: OrderStatusHistoryEntry['role'],
  showActorName: boolean
): string {
  const roleLabel = role === 'ADMIN' ? 'Admin' : 'Customer';
  const trimmedName = changedBy.trim();
  const isReadableName =
    showActorName &&
    trimmedName.length > 0 &&
    trimmedName !== 'Unknown user' &&
    !/^[a-f0-9]{24}$/i.test(trimmedName);

  return isReadableName
    ? `by ${trimmedName} (${roleLabel})`
    : `by ${roleLabel}`;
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
      <p className="text-sm text-secondary">
        No status updates have been recorded yet.
      </p>
    );
  }

  return (
    <ol className="space-y-4" aria-label="Order status timeline">
      {orderedHistory.map((entry, index) => {
        const Icon = STATUS_ICONS[entry.status];
        const meta = ORDER_STATUS_META[entry.status];
        const isLast = index === orderedHistory.length - 1;
        const actorLabel = formatActorLabel(
          entry.changedBy,
          entry.role,
          showActorName
        );

        return (
          <li
            key={`${entry.status}-${entry.changedAt}-${index}`}
            className="relative flex gap-3.5"
          >
            {!isLast ? (
              <span
                aria-hidden="true"
                className="absolute left-4 top-8 -bottom-4 w-px bg-border"
              />
            ) : null}

            <div
              aria-hidden="true"
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border',
                meta.badgeClassName
              )}
            >
              <Icon className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={entry.status} size="sm" />
                  <span className="text-xs font-medium text-secondary">
                    {actorLabel}
                  </span>
                </div>
                <time
                  dateTime={entry.changedAt}
                  className="text-xs text-secondary tabular-nums"
                >
                  {formatTimelineDate(entry.changedAt)}
                </time>
              </div>

              {entry.note ? (
                <p className="mt-2 rounded border border-border bg-surface px-3 py-2 text-xs leading-5 text-foreground">
                  {entry.note}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
