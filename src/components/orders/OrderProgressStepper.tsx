import type * as React from 'react';
import { Ban, Check, RotateCcw, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/date-ranges';
import type { OrderStatus, OrderStatusHistoryEntry } from '@/types';

export interface OrderProgressStepperProps {
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
}

type StandardOrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED';
type ExceptionOrderStatus = Exclude<OrderStatus, StandardOrderStatus>;

const STANDARD_STEPS: ReadonlyArray<{
  status: StandardOrderStatus;
  label: string;
}> = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'DELIVERED', label: 'Delivered' },
];

const EXCEPTION_META: Record<
  ExceptionOrderStatus,
  {
    title: string;
    description: string;
    containerClassName: string;
    iconClassName: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  CANCELLED: {
    title: 'Order cancelled',
    description:
      'This order was cancelled before dispatch and reserved items were returned to stock. No Cash on Delivery payment is due.',
    containerClassName: 'border-[#DCD9D0] bg-[#F3F1EC] text-[#494740]',
    iconClassName: 'text-[#494740]',
    icon: Ban,
  },
  REJECTED: {
    title: 'Order declined',
    description:
      'This order could not be fulfilled by the store and reserved items were returned to stock.',
    containerClassName: 'border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]',
    iconClassName: 'text-[#9B2226]',
    icon: XCircle,
  },
  RETURN_REQUESTED: {
    title: 'Return request under review',
    description:
      'Your return request has been submitted and is waiting for store review.',
    containerClassName: 'border-[#EED8A8] bg-[#FDF6E8] text-[#8A5209]',
    iconClassName: 'text-[#8A5209]',
    icon: RotateCcw,
  },
  RETURNED: {
    title: 'Return completed',
    description:
      'Your return request was approved and this order has been marked as returned.',
    containerClassName: 'border-[#DCD9D0] bg-[#F3F1EC] text-[#494740]',
    iconClassName: 'text-[#494740]',
    icon: RotateCcw,
  },
  RETURN_REJECTED: {
    title: 'Return request declined',
    description:
      'Your return request was reviewed and could not be approved. Check the reason below or status history for details.',
    containerClassName: 'border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]',
    iconClassName: 'text-[#9B2226]',
    icon: XCircle,
  },
};

function sortHistoryChronologically(
  statusHistory: OrderStatusHistoryEntry[]
): OrderStatusHistoryEntry[] {
  return [...statusHistory].sort((a, b) => {
    const timeA = new Date(a.changedAt).getTime();
    const timeB = new Date(b.changedAt).getTime();
    if (Number.isNaN(timeA) || Number.isNaN(timeB)) {
      return 0;
    }
    return timeA - timeB;
  });
}

function getStepTimestampMap(
  sortedHistory: OrderStatusHistoryEntry[]
): Partial<Record<StandardOrderStatus, string>> {
  const timestamps: Partial<Record<StandardOrderStatus, string>> = {};

  for (const entry of sortedHistory) {
    if (
      entry.status === 'PENDING' ||
      entry.status === 'CONFIRMED' ||
      entry.status === 'SHIPPED' ||
      entry.status === 'DELIVERED'
    ) {
      if (!timestamps[entry.status]) {
        timestamps[entry.status] = entry.changedAt;
      }
    }
  }

  return timestamps;
}

function getLatestReasonForStatus(
  status: OrderStatus,
  sortedHistory: OrderStatusHistoryEntry[]
): string | undefined {
  for (let index = sortedHistory.length - 1; index >= 0; index -= 1) {
    const entry = sortedHistory[index];
    if (entry.status === status && entry.note && entry.note.trim()) {
      return entry.note.trim();
    }
  }
  return undefined;
}

export function OrderProgressStepper({
  status,
  statusHistory,
}: OrderProgressStepperProps) {
  const sortedHistory = sortHistoryChronologically(statusHistory);
  const currentStepIndex = STANDARD_STEPS.findIndex(
    (step) => step.status === status
  );

  if (currentStepIndex === -1) {
    const exceptionStatus = status as ExceptionOrderStatus;
    const meta = EXCEPTION_META[exceptionStatus];
    const Icon = meta.icon;
    const latestReason = getLatestReasonForStatus(status, sortedHistory);

    return (
      <div
        role="status"
        aria-label={`Order status summary: ${meta.title}`}
        className={cn(
          'rounded-md border px-4 py-3.5',
          meta.containerClassName
        )}
      >
        <div className="flex items-start gap-3">
          <Icon
            className={cn('mt-0.5 h-4 w-4 shrink-0', meta.iconClassName)}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold leading-5">{meta.title}</p>
            <p className="text-xs leading-5 text-[#494740]">
              {meta.description}
            </p>
            {latestReason ? (
              <p className="mt-2 rounded border border-[#CFCBC0] bg-white px-3 py-2 text-xs leading-5 text-[#55534C]">
                <span className="font-semibold text-[#151513]">Reason:</span>{' '}
                {latestReason}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const stepTimestamps = getStepTimestampMap(sortedHistory);
  const isOrderDelivered = currentStepIndex === STANDARD_STEPS.length - 1;

  return (
    <div aria-label="Order fulfillment progress">
      {/* Desktop horizontal 4-step milestone bar */}
      <ol className="hidden sm:grid sm:grid-cols-4">
        {STANDARD_STEPS.map((step, index) => {
          const isCompleted =
            index < currentStepIndex || (index === currentStepIndex && isOrderDelivered);
          const isCurrent = index === currentStepIndex;
          const isReached = index <= currentStepIndex;
          const timestamp = isReached ? stepTimestamps[step.status] : undefined;

          return (
            <li
              key={step.status}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex flex-col items-center px-2 text-center"
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-3.5 right-1/2 left-0 h-0.5 -translate-y-1/2',
                    index <= currentStepIndex ? 'bg-[#1B4332]' : 'bg-[#E6E3DB]'
                  )}
                />
              ) : null}

              {index < STANDARD_STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-3.5 left-1/2 right-0 h-0.5 -translate-y-1/2',
                    index < currentStepIndex ? 'bg-[#1B4332]' : 'bg-[#E6E3DB]'
                  )}
                />
              ) : null}

              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 flex h-7 w-7 items-center justify-center rounded-full',
                  isCompleted
                    ? isCurrent
                      ? 'bg-[#1B4332] text-white ring-4 ring-[#EAF3EE]'
                      : 'bg-[#1B4332] text-white'
                    : isCurrent
                      ? 'bg-[#1B4332] ring-4 ring-[#EAF3EE]'
                      : 'border-2 border-[#E6E3DB] bg-white'
                )}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : isCurrent ? (
                  <span className="h-2 w-2 rounded-full bg-white" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-[#E6E3DB]" />
                )}
              </span>

              <span
                className={cn(
                  'mt-2.5 text-xs leading-4',
                  isCurrent
                    ? 'font-semibold text-[#1B4332]'
                    : isReached
                      ? 'font-medium text-[#151513]'
                      : 'font-normal text-[#78756C]'
                )}
              >
                {step.label}
              </span>

              {timestamp ? (
                <time
                  dateTime={timestamp}
                  className="mt-0.5 text-[11px] leading-4 text-[#55534C] tabular-nums"
                >
                  {formatDateTime(timestamp)}
                </time>
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* Mobile compact vertical milestone bar */}
      <ol className="sm:hidden">
        {STANDARD_STEPS.map((step, index) => {
          const isCompleted =
            index < currentStepIndex || (index === currentStepIndex && isOrderDelivered);
          const isCurrent = index === currentStepIndex;
          const isReached = index <= currentStepIndex;
          const isLastStep = index === STANDARD_STEPS.length - 1;
          const timestamp = isReached ? stepTimestamps[step.status] : undefined;

          return (
            <li
              key={step.status}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-start gap-3 pb-4 last:pb-0"
            >
              {!isLastStep ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-6 bottom-0 left-[11px] w-0.5',
                    index < currentStepIndex ? 'bg-[#1B4332]' : 'bg-[#E6E3DB]'
                  )}
                />
              ) : null}

              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                  isCompleted
                    ? isCurrent
                      ? 'bg-[#1B4332] text-white ring-4 ring-[#EAF3EE]'
                      : 'bg-[#1B4332] text-white'
                    : isCurrent
                      ? 'bg-[#1B4332] ring-4 ring-[#EAF3EE]'
                      : 'border-2 border-[#E6E3DB] bg-white'
                )}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                ) : isCurrent ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E6E3DB]" />
                )}
              </span>

              <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 pt-0.5">
                <span
                  className={cn(
                    'text-sm leading-5',
                    isCurrent
                      ? 'font-semibold text-[#1B4332]'
                      : isReached
                        ? 'font-medium text-[#151513]'
                        : 'font-normal text-[#78756C]'
                  )}
                >
                  {step.label}
                </span>

                {timestamp ? (
                  <time
                    dateTime={timestamp}
                    className="text-xs text-[#55534C] tabular-nums"
                  >
                    {formatDateTime(timestamp)}
                  </time>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
