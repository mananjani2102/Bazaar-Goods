import type { BadgeVariant } from '@/components/ui/Badge';
import { RETURN_WINDOW_DAYS } from '@/lib/config';
import type { OrderStatus, UserRole } from '@/types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * MS_PER_DAY;

export interface OrderTransitionRule {
  target: OrderStatus;
  roles: readonly UserRole[];
  requireReturnWindow?: boolean;
}

export interface OrderStatusMeta {
  label: string;
  actionLabel: string;
  badgeVariant: BadgeVariant;
  badgeClassName: string;
}

export type TransitionValidationResult =
  | { allowed: true }
  | { allowed: false; reason: string };

/**
 * Single source of truth for all valid order status transitions and permitted actor roles.
 */
export const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderTransitionRule[]
> = {
  PENDING: [
    { target: 'CONFIRMED', roles: ['ADMIN'] },
    { target: 'REJECTED', roles: ['ADMIN'] },
    { target: 'CANCELLED', roles: ['USER', 'ADMIN'] },
  ],
  CONFIRMED: [
    { target: 'SHIPPED', roles: ['ADMIN'] },
    { target: 'REJECTED', roles: ['ADMIN'] },
    { target: 'CANCELLED', roles: ['USER', 'ADMIN'] },
  ],
  SHIPPED: [{ target: 'DELIVERED', roles: ['ADMIN'] }],
  DELIVERED: [
    {
      target: 'RETURN_REQUESTED',
      roles: ['USER'],
      requireReturnWindow: true,
    },
  ],
  RETURN_REQUESTED: [
    { target: 'RETURNED', roles: ['ADMIN'] },
    { target: 'RETURN_REJECTED', roles: ['ADMIN'] },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

const REASON_REQUIRED_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  'CANCELLED',
  'REJECTED',
  'RETURN_REQUESTED',
  'RETURNED',
  'RETURN_REJECTED',
]);

const STOCK_RESTORE_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  'CANCELLED',
  'REJECTED',
  'RETURNED',
]);

/**
 * Single source of truth for display labels, action labels, and flat WCAG AA badge styles.
 */
export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDING: {
    label: 'Pending',
    actionLabel: 'Pending',
    badgeVariant: 'warning',
    badgeClassName: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  },
  CONFIRMED: {
    label: 'Confirmed',
    actionLabel: 'Confirm Order',
    badgeVariant: 'info',
    badgeClassName: 'border-[#BFDBFE] bg-[#F0F6FA] text-[#0F4C81]',
  },
  SHIPPED: {
    label: 'Shipped',
    actionLabel: 'Mark Shipped',
    badgeVariant: 'accent',
    badgeClassName: 'border-[#C6DFD7] bg-accent-subtle text-accent',
  },
  DELIVERED: {
    label: 'Delivered',
    actionLabel: 'Mark Delivered',
    badgeVariant: 'success',
    badgeClassName: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  CANCELLED: {
    label: 'Cancelled',
    actionLabel: 'Cancel Order',
    badgeVariant: 'neutral',
    badgeClassName: 'border-border bg-muted text-secondary',
  },
  REJECTED: {
    label: 'Rejected',
    actionLabel: 'Reject Order',
    badgeVariant: 'danger',
    badgeClassName: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
  RETURN_REQUESTED: {
    label: 'Return Requested',
    actionLabel: 'Request Return',
    badgeVariant: 'warning',
    badgeClassName: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  },
  RETURNED: {
    label: 'Returned',
    actionLabel: 'Approve Return',
    badgeVariant: 'neutral',
    badgeClassName: 'border-border bg-muted text-secondary',
  },
  RETURN_REJECTED: {
    label: 'Return Rejected',
    actionLabel: 'Reject Return',
    badgeVariant: 'danger',
    badgeClassName: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
};

/**
 * Checks whether the reference time is within RETURN_WINDOW_DAYS of delivery.
 */
export function isWithinReturnWindow(
  deliveredAt: Date | string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) {
    return false;
  }

  const deliveredDate =
    deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  const deliveredTime = deliveredDate.getTime();
  const nowTime = now.getTime();

  if (Number.isNaN(deliveredTime) || Number.isNaN(nowTime)) {
    return false;
  }

  const elapsedMs = nowTime - deliveredTime;
  return elapsedMs >= 0 && elapsedMs <= RETURN_WINDOW_MS;
}

/**
 * Returns the ordered list of target statuses the given role may transition to next.
 */
export function getAllowedNextStatuses(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  now?: Date
): OrderStatus[] {
  const rules = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
  return rules
    .filter((rule) => {
      if (!rule.roles.includes(role)) {
        return false;
      }
      if (rule.requireReturnWindow && !isWithinReturnWindow(deliveredAt, now)) {
        return false;
      }
      return true;
    })
    .map((rule) => rule.target);
}

/**
 * Validates whether an actor with the given role can transition an order to targetStatus.
 */
export function validateTransition(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  now?: Date
): TransitionValidationResult {
  const currentLabel = ORDER_STATUS_META[currentStatus].label;
  const targetLabel = ORDER_STATUS_META[targetStatus].label;

  if (currentStatus === targetStatus) {
    return {
      allowed: false,
      reason: `Order is already marked as ${currentLabel}.`,
    };
  }

  const rules = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
  if (rules.length === 0) {
    return {
      allowed: false,
      reason: `Orders with status ${currentLabel} are final and cannot be changed.`,
    };
  }

  const matchingRule = rules.find((rule) => rule.target === targetStatus);
  if (!matchingRule) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${currentLabel} to ${targetLabel}.`,
    };
  }

  if (!matchingRule.roles.includes(role)) {
    return {
      allowed: false,
      reason: `Your account role cannot transition an order to ${targetLabel}.`,
    };
  }

  if (
    matchingRule.requireReturnWindow &&
    !isWithinReturnWindow(deliveredAt, now)
  ) {
    if (!deliveredAt) {
      return {
        allowed: false,
        reason: 'Return requests require a recorded delivery timestamp.',
      };
    }

    return {
      allowed: false,
      reason: `Return requests must be submitted within ${RETURN_WINDOW_DAYS} days of delivery.`,
    };
  }

  return { allowed: true };
}

/**
 * Returns true when transitioning to targetStatus requires a written reason.
 */
export function requiresReasonForTransition(targetStatus: OrderStatus): boolean {
  return REASON_REQUIRED_STATUSES.has(targetStatus);
}

/**
 * Returns true when transitioning to targetStatus must restore ordered item stock.
 */
export function shouldRestoreStockOnTransition(
  targetStatus: OrderStatus
): boolean {
  return STOCK_RESTORE_STATUSES.has(targetStatus);
}
