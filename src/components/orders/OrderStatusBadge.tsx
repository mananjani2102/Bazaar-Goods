import { Badge, type BadgeSize, type BadgeVariant } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { ORDER_STATUS_META } from '@/lib/order-status';
import type { OrderStatus } from '@/types';

const STATUS_DOT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--status-neutral-text)]',
  accent: 'bg-[var(--brand-accent)]',
  success: 'bg-[var(--status-success-text)]',
  warning: 'bg-[var(--warm-accent)]',
  danger: 'bg-[var(--status-danger-text)]',
  info: 'bg-[var(--status-info-text)]',
};

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: BadgeSize;
  showDot?: boolean;
  className?: string;
}

export function OrderStatusBadge({
  status,
  size = 'sm',
  showDot = false,
  className,
}: OrderStatusBadgeProps) {
  const meta = ORDER_STATUS_META[status];

  return (
    <Badge
      variant={meta.badgeVariant}
      size={size}
      className={cn(showDot ? 'gap-1.5' : undefined, className)}
    >
      {showDot ? (
        <span
          aria-hidden="true"
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full',
            STATUS_DOT_CLASSES[meta.badgeVariant]
          )}
        />
      ) : null}
      <span>{meta.label}</span>
    </Badge>
  );
}
