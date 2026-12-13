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
import { cn } from '@/lib/cn';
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
  isException: boolean;
  buttonVariant: ButtonVariant;
  buttonClassName?: string;
  dialogVariant: 'primary' | 'danger';
  icon: React.ComponentType<{ className?: string }>;
  confirmLabel: string;
  buildDescription: (orderNumber: string) => string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
}

const STATUS_GUIDANCE: Record<OrderStatus, string> = {
  PENDING:
    'Awaiting confirmation. Confirm to prepare shipment, or reject or cancel with a reason.',
  CONFIRMED:
    'Order confirmed. Mark as shipped once dispatched, or reject or cancel with a reason.',
  SHIPPED:
    'In transit to customer. Mark as delivered once Cash on Delivery payment is collected.',
  DELIVERED:
    'Order delivered and Cash on Delivery sale recorded in the ledger.',
  RETURN_REQUESTED:
    'Customer requested a return. Approve return to restore stock and record refund, or reject with a reason.',
  RETURNED:
    'Return approved, ordered stock restored, and refund entry recorded.',
  CANCELLED: 'Order cancelled and ordered stock restored.',
  REJECTED: 'Order rejected and ordered stock restored.',
  RETURN_REJECTED: 'Return request rejected.',
};

const ACTION_PRESENTATION: Partial<Record<OrderStatus, ActionPresentation>> = {
  CONFIRMED: {
    isException: false,
    buttonVariant: 'primary',
    buttonClassName: 'bg-[#0F172A] text-white hover:bg-[#1E293B]',
    dialogVariant: 'primary',
    icon: CheckCircle2,
    confirmLabel: 'Confirm Order',
    buildDescription: (orderNumber) =>
      `Confirm order ${orderNumber} and move it into packing and dispatch.`,
  },
  SHIPPED: {
    isException: false,
    buttonVariant: 'primary',
    buttonClassName: 'bg-[#0F172A] text-white hover:bg-[#1E293B]',
    dialogVariant: 'primary',
    icon: Truck,
    confirmLabel: 'Mark Shipped',
    buildDescription: (orderNumber) =>
      `Mark order ${orderNumber} as shipped to the customer.`,
  },
  DELIVERED: {
    isException: false,
    buttonVariant: 'confirm',
    buttonClassName: 'bg-[#1B4332] text-white hover:bg-[#133124]',
    dialogVariant: 'primary',
    icon: PackageCheck,
    confirmLabel: 'Mark Delivered',
    buildDescription: (orderNumber) =>
      `Mark order ${orderNumber} as delivered. This records the Cash on Delivery sale in the revenue ledger.`,
  },
  CANCELLED: {
    isException: true,
    buttonVariant: 'outline',
    buttonClassName:
      'border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800',
    dialogVariant: 'danger',
    icon: Ban,
    confirmLabel: 'Cancel Order',
    buildDescription: (orderNumber) =>
      `Cancel order ${orderNumber} and restore all ordered quantities back to product stock.`,
    reasonLabel: 'Cancellation reason (at least 5 characters)',
    reasonPlaceholder: 'Explain why this order is being cancelled',
  },
  REJECTED: {
    isException: true,
    buttonVariant: 'outline',
    buttonClassName:
      'border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800',
    dialogVariant: 'danger',
    icon: XCircle,
    confirmLabel: 'Reject Order',
    buildDescription: (orderNumber) =>
      `Reject order ${orderNumber} and restore all ordered quantities back to product stock.`,
    reasonLabel: 'Rejection reason (at least 5 characters)',
    reasonPlaceholder: 'Explain why this order is being rejected',
  },
  RETURNED: {
    isException: false,
    buttonVariant: 'confirm',
    buttonClassName: 'bg-[#1B4332] text-white hover:bg-[#133124]',
    dialogVariant: 'primary',
    icon: RotateCcw,
    confirmLabel: 'Approve Return',
    buildDescription: (orderNumber) =>
      `Approve the return for order ${orderNumber}. This restores ordered stock and records a refund entry in the revenue ledger.`,
    reasonLabel: 'Approval note (at least 5 characters)',
    reasonPlaceholder:
      'Record the reason or inspection note for approving this return',
  },
  RETURN_REJECTED: {
    isException: true,
    buttonVariant: 'outline',
    buttonClassName:
      'border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800',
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
  isException: false,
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
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Status: {ORDER_STATUS_META[status].label}
          </p>
          <p className="text-[13px] leading-5 text-slate-700">
            {STATUS_GUIDANCE[status]}
          </p>
        </div>

        <div className="shrink-0">
          {allowedStatuses.length === 0 ? (
            <p className="text-xs font-medium text-slate-500">
              No further admin actions available for this status.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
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
                    loading={isBusy && selectedTarget === targetStatus}
                    onClick={() => {
                      setErrorMessage(undefined);
                      setSuccessMessage(undefined);
                      setSelectedTarget(targetStatus);
                    }}
                    className={cn('h-9 px-3.5', presentation.buttonClassName)}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{meta.actionLabel}</span>
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {successMessage || errorMessage ? (
        <div className="mt-3 border-t border-slate-200 pt-3">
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
        </div>
      ) : null}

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
