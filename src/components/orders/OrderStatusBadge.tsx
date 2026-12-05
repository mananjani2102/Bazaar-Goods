import { Badge, type BadgeSize } from '@/components/ui/Badge';
import { ORDER_STATUS_META } from '@/lib/order-status';
import type { OrderStatus } from '@/types';

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: BadgeSize;
  className?: string;
}

export function OrderStatusBadge({
  status,
  size = 'sm',
  className,
}: OrderStatusBadgeProps) {
  const meta = ORDER_STATUS_META[status];

  return (
    <Badge variant={meta.badgeVariant} size={size} className={className}>
      {meta.label}
    </Badge>
  );
}
