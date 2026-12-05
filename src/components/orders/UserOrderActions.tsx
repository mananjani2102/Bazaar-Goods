'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Ban, RotateCcw } from 'lucide-react';
import {
  cancelOrderAction,
  requestReturnAction,
} from '@/actions/order.actions';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RETURN_WINDOW_DAYS } from '@/lib/config';
import {
  getAllowedNextStatuses,
  ORDER_STATUS_META,
} from '@/lib/order-status';
import type { OrderStatus } from '@/types';

export interface UserOrderActionsProps {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  deliveredAt?: string;
}

type UserActionDialogType = 'CANCELLED' | 'RETURN_REQUESTED' | null;

export function UserOrderActions({
  orderId,
  orderNumber,
  status,
  deliveredAt,
}: UserOrderActionsProps) {
  const router = useRouter();
  const [activeDialog, setActiveDialog] =
    React.useState<UserActionDialogType>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRefreshing, startRefreshTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>();
  const [successMessage, setSuccessMessage] = React.useState<
    string | undefined
  >();

  const allowedStatuses = getAllowedNextStatuses(status, 'USER', deliveredAt);
  const canCancel = allowedStatuses.includes('CANCELLED');
  const canRequestReturn = allowedStatuses.includes('RETURN_REQUESTED');
  const isReturnWindowExpired =
    status === 'DELIVERED' && !canRequestReturn;

  const isBusy = isSubmitting || isRefreshing;

  async function handleConfirm(reason?: string) {
    if (!activeDialog || isBusy) {
      return;
    }

    const trimmedReason = (reason ?? '').trim();
    if (trimmedReason.length < 5) {
      setActiveDialog(null);
      setSuccessMessage(undefined);
      setErrorMessage('Please provide a reason of at least 5 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(undefined);
    setSuccessMessage(undefined);

    try {
      const result =
        activeDialog === 'CANCELLED'
          ? await cancelOrderAction(orderId, trimmedReason)
          : await requestReturnAction(orderId, trimmedReason);

      setActiveDialog(null);

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      setSuccessMessage(result.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } catch {
      setActiveDialog(null);
      setErrorMessage('Unable to update order right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (
    !canCancel &&
    !canRequestReturn &&
    !isReturnWindowExpired &&
    !errorMessage &&
    !successMessage
  ) {
    return null;
  }

  const isCancelDialog = activeDialog === 'CANCELLED';

  return (
    <div className="space-y-3">
      {successMessage ? (
        <Alert variant="success" title="Order updated">
          {successMessage}
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert variant="error" title="Action failed">
          {errorMessage}
        </Alert>
      ) : null}

      {isReturnWindowExpired ? (
        <p className="text-xs text-secondary">
          The {RETURN_WINDOW_DAYS}-day return window for this delivered order
          has closed.
        </p>
      ) : null}

      {canCancel || canRequestReturn ? (
        <div className="flex flex-wrap items-center gap-3">
          {canCancel ? (
            <Button
              type="button"
              variant="danger"
              size="md"
              disabled={isBusy}
              loading={isBusy && activeDialog === null}
              onClick={() => {
                setErrorMessage(undefined);
                setSuccessMessage(undefined);
                setActiveDialog('CANCELLED');
              }}
            >
              <Ban className="h-4 w-4" aria-hidden="true" />
              <span>{ORDER_STATUS_META.CANCELLED.actionLabel}</span>
            </Button>
          ) : null}

          {canRequestReturn ? (
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isBusy}
              loading={isBusy && activeDialog === null}
              onClick={() => {
                setErrorMessage(undefined);
                setSuccessMessage(undefined);
                setActiveDialog('RETURN_REQUESTED');
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{ORDER_STATUS_META.RETURN_REQUESTED.actionLabel}</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      <ConfirmDialog
        open={activeDialog !== null}
        onClose={() => {
          if (!isSubmitting) {
            setActiveDialog(null);
          }
        }}
        onConfirm={handleConfirm}
        title={
          isCancelDialog
            ? `Cancel order ${orderNumber}`
            : `Request return for ${orderNumber}`
        }
        description={
          isCancelDialog
            ? 'Cancelling this order will stop processing and restore ordered items to stock.'
            : `Return requests can be reviewed by the store within ${RETURN_WINDOW_DAYS} days of delivery.`
        }
        confirmLabel={
          isCancelDialog ? 'Confirm Cancellation' : 'Submit Return Request'
        }
        cancelLabel="Close"
        variant={isCancelDialog ? 'danger' : 'primary'}
        requireReason
        minReasonLength={5}
        reasonLabel={
          isCancelDialog
            ? 'Reason for cancellation (at least 5 characters)'
            : 'Reason for return (at least 5 characters)'
        }
        reasonPlaceholder={
          isCancelDialog
            ? 'Tell us why you are cancelling this order'
            : 'Describe why you would like to return this order'
        }
        reasonRequiredMessage="Please provide a reason before submitting."
        reasonTooShortMessage="Please provide a reason of at least 5 characters."
        loading={isSubmitting}
      />
    </div>
  );
}
