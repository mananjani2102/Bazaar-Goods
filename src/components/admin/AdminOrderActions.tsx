'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Ban,
  CheckCircle2,
  PackageCheck,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import { updateOrderStatusAction } from '@/actions/order.actions';
import { Alert } from '@/components/ui/Alert';
import { Button, type ButtonVariant } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  getAllowedNextStatuses,
  ORDER_STATUS_META,
  requiresReasonForTransition,
} from '@/lib/order-status';
import type { OrderStatus } from '@/types';

export interface AdminOrderActionsProps {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
}

interface ActionPresentation {
  buttonVariant: ButtonVariant;
  dialogVariant: 'primary' | 'danger';
  icon: React.ComponentType<{ className?: string }>;
  confirmLabel: string;
  buildDescription: (orderNumber: string) => string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
}

const ACTION_PRESENTATION: Partial<Record<OrderStatus, ActionPresentation>> = {
  CONFIRMED: {
    buttonVariant: 'primary',
    dialogVariant: 'primary',
    icon: CheckCircle2,
    confirmLabel: 'Confirm Order',
    buildDescription: (orderNumber) =>
      `Confirm order ${orderNumber} and move it into packing and dispatch.`,
  },
  SHIPPED: {
    buttonVariant: 'primary',
    dialogVariant: 'primary',
    icon: Truck,
    confirmLabel: 'Mark Shipped',
    buildDescription: (orderNumber) =>
      `Mark order ${orderNumber} as shipped to the customer.`,
  },
  DELIVERED: {
    buttonVariant: 'primary',
    dialogVariant: 'primary',
    icon: PackageCheck,
    confirmLabel: 'Mark Delivered',
    buildDescription: (orderNumber) =>
      `Mark order ${orderNumber} as delivered. This records the Cash on Delivery sale in the revenue ledger.`,
  },
  CANCELLED: {
    buttonVariant: 'danger',
    dialogVariant: 'danger',
    icon: Ban,
    confirmLabel: 'Cancel Order',
    buildDescription: (orderNumber) =>
      `Cancel order ${orderNumber} and restore all ordered quantities back to product stock.`,
    reasonLabel: 'Cancellation reason (at least 5 characters)',
    reasonPlaceholder: 'Explain why this order is being cancelled',
  },
  REJECTED: {
    buttonVariant: 'danger',
    dialogVariant: 'danger',
    icon: XCircle,
    confirmLabel: 'Reject Order',
    buildDescription: (orderNumber) =>
      `Reject order ${orderNumber} and restore all ordered quantities back to product stock.`,
    reasonLabel: 'Rejection reason (at least 5 characters)',
    reasonPlaceholder: 'Explain why this order is being rejected',
  },
  RETURNED: {
    buttonVariant: 'primary',
    dialogVariant: 'primary',
    icon: RotateCcw,
    confirmLabel: 'Approve Return',
    buildDescription: (orderNumber) =>
      `Approve the return for order ${orderNumber}. This restores ordered stock and records a refund entry in the revenue ledger.`,
    reasonLabel: 'Approval note (at least 5 characters)',
    reasonPlaceholder: 'Record the reason or inspection note for approving this return',
  },
  RETURN_REJECTED: {
    buttonVariant: 'danger',
    dialogVariant: 'danger',
    icon: XCircle,
    confirmLabel: 'Reject Return',
    buildDescription: (orderNumber) =>
      `Reject the return request for order ${orderNumber}.`,
    reasonLabel: 'Return rejection reason (at least 5 characters)',
    reasonPlaceholder: 'Explain why this return request is being rejected',
  },
};

const DEFAULT_PRESENTATION: ActionPresentation = {
  buttonVariant: 'outline',
  dialogVariant: 'primary',
  icon: CheckCircle2,
  confirmLabel: 'Confirm',
  buildDescription: (orderNumber) =>
    `Update the status of order ${orderNumber}.`,
};

export function AdminOrderActions({
  orderId,
  orderNumber,
  status,
}: AdminOrderActionsProps) {
  const router = useRouter();
  const [selectedTarget, setSelectedTarget] =
    React.useState<OrderStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRefreshing, startRefreshTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>();
  const [successMessage, setSuccessMessage] = React.useState<
    string | undefined
  >();

  const allowedStatuses = getAllowedNextStatuses(status, 'ADMIN');
  const isBusy = isSubmitting || isRefreshing;

  async function handleConfirm(reason?: string) {
    if (!selectedTarget || isBusy) {
      return;
    }

    const needsReason = requiresReasonForTransition(selectedTarget);
    const trimmedReason = reason?.trim() ?? '';

    if (needsReason && trimmedReason.length < 5) {
      setSelectedTarget(null);
      setSuccessMessage(undefined);
      setErrorMessage('Please provide a reason of at least 5 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(undefined);
    setSuccessMessage(undefined);

    try {
      const result = await updateOrderStatusAction(
        orderId,
        selectedTarget,
        needsReason ? trimmedReason : undefined
      );

      setSelectedTarget(null);

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      setSuccessMessage(result.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } catch {
      setSelectedTarget(null);
      setErrorMessage(
        'Unable to update order status right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const dialogPresentation = selectedTarget
    ? (ACTION_PRESENTATION[selectedTarget] ?? DEFAULT_PRESENTATION)
    : null;
  const dialogRequiresReason = selectedTarget
    ? requiresReasonForTransition(selectedTarget)
    : false;
  const dialogMeta = selectedTarget ? ORDER_STATUS_META[selectedTarget] : null;

  return (
    <div className="space-y-3">
      {successMessage ? (
        <Alert variant="success" title="Order updated">
          {successMessage}
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert variant="error" title="Update failed">
          {errorMessage}
        </Alert>
      ) : null}

      {allowedStatuses.length === 0 ? (
        <p className="rounded border border-[#D5D9DF] bg-[#F8F9FA] px-3 py-2 text-xs text-secondary">
          No further status actions available for an order in{' '}
          <span className="font-semibold text-foreground">
            {ORDER_STATUS_META[status].label}
          </span>{' '}
          status.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {allowedStatuses.map((targetStatus) => {
            const meta = ORDER_STATUS_META[targetStatus];
            const presentation =
              ACTION_PRESENTATION[targetStatus] ?? DEFAULT_PRESENTATION;
            const Icon = presentation.icon;

            return (
              <Button
                key={targetStatus}
                type="button"
                variant={presentation.buttonVariant}
                size="sm"
                disabled={isBusy}
                onClick={() => {
                  setErrorMessage(undefined);
                  setSuccessMessage(undefined);
                  setSelectedTarget(targetStatus);
                }}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{meta.actionLabel}</span>
              </Button>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={selectedTarget !== null}
        onClose={() => {
          if (!isSubmitting) {
            setSelectedTarget(null);
          }
        }}
        onConfirm={handleConfirm}
        title={
          dialogMeta
            ? `${dialogMeta.actionLabel}: ${orderNumber}`
            : `Update ${orderNumber}`
        }
        description={
          dialogPresentation
            ? dialogPresentation.buildDescription(orderNumber)
            : undefined
        }
        confirmLabel={dialogPresentation?.confirmLabel ?? 'Confirm'}
        cancelLabel="Cancel"
        variant={dialogPresentation?.dialogVariant ?? 'primary'}
        requireReason={dialogRequiresReason}
        minReasonLength={dialogRequiresReason ? 5 : 1}
        reasonLabel={
          dialogPresentation?.reasonLabel ?? 'Reason (at least 5 characters)'
        }
        reasonPlaceholder={
          dialogPresentation?.reasonPlaceholder ??
          'Enter a reason for this action'
        }
        reasonRequiredMessage="Please provide a reason of at least 5 characters."
        reasonTooShortMessage="Please provide a reason of at least 5 characters."
        loading={isSubmitting}
      />
    </div>
  );
}
