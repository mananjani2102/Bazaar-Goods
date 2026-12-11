'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Ban, Loader2, RotateCcw } from 'lucide-react';
import {
  cancelOrderAction,
  requestReturnAction,
} from '@/actions/order.actions';
import { Alert } from '@/components/ui/Alert';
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

const ACTION_BUTTON_BASE_CLASS =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-[var(--ease-ui)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 sm:h-10 sm:w-auto';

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
  const showInlineLoading = isBusy && activeDialog === null;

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
    <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:shrink-0 sm:items-end">
      {canCancel || canRequestReturn ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {canCancel ? (
            <button
              type="button"
              disabled={isBusy}
              aria-busy={showInlineLoading || undefined}
              onClick={() => {
                setErrorMessage(undefined);
                setSuccessMessage(undefined);
                setActiveDialog('CANCELLED');
              }}
              className={`${ACTION_BUTTON_BASE_CLASS} border-[#9B2226] bg-white text-[#9B2226] hover:bg-[#FCEEEE] active:bg-[#F9DADA] focus-visible:outline-[#9B2226]`}
            >
              {showInlineLoading ? (
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{ORDER_STATUS_META.CANCELLED.actionLabel}</span>
            </button>
          ) : null}

          {canRequestReturn ? (
            <button
              type="button"
              disabled={isBusy}
              aria-busy={showInlineLoading || undefined}
              onClick={() => {
                setErrorMessage(undefined);
                setSuccessMessage(undefined);
                setActiveDialog('RETURN_REQUESTED');
              }}
              className={`${ACTION_BUTTON_BASE_CLASS} border-[#1B4332] bg-white text-[#1B4332] hover:bg-[#EAF3EE] active:bg-[#D8EAE0] focus-visible:outline-[#1B4332]`}
            >
              {showInlineLoading ? (
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{ORDER_STATUS_META.RETURN_REQUESTED.actionLabel}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {isReturnWindowExpired ? (
        <p className="text-xs text-[#55534C] sm:text-right">
          The {RETURN_WINDOW_DAYS}-day return window for this delivered order
          has closed.
        </p>
      ) : null}

      {successMessage ? (
        <Alert variant="success" title="Order updated" className="text-left sm:max-w-sm">
          {successMessage}
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert variant="error" title="Action failed" className="text-left sm:max-w-sm">
          {errorMessage}
        </Alert>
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
