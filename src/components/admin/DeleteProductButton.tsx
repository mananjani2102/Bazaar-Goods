'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteProductAction } from '@/actions/product.actions';
import { emitAdminProductFeedback } from '@/components/admin/AdminProductFilters';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export interface DeleteProductButtonProps {
  productId: string;
  productName: string;
  isActive: boolean;
}

export function DeleteProductButton({
  productId,
  productName,
  isActive,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRefreshing, startRefreshTransition] = React.useTransition();

  const isBusy = isSubmitting || isRefreshing;

  async function handleConfirm() {
    if (isBusy) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await deleteProductAction(productId);
      setOpen(false);
      emitAdminProductFeedback({
        success: result.success,
        message: result.message,
      });

      if (result.success) {
        startRefreshTransition(() => {
          router.refresh();
        });
      }
    } catch {
      setOpen(false);
      emitAdminProductFeedback({
        success: false,
        message: 'Unable to delete product right now. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setOpen(true)}
        aria-label={`Delete ${productName}`}
        title={`Delete ${productName}`}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:border-[#F0C4C6] hover:bg-[#FCEEEE] hover:text-[#9B2226] active:bg-[#FEE2E2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <ConfirmDialog
        open={open}
        onClose={() => {
          if (!isSubmitting) {
            setOpen(false);
          }
        }}
        onConfirm={handleConfirm}
        title={
          isActive
            ? `Delete "${productName}"?`
            : `Delete inactive product "${productName}"?`
        }
        description="If this product appears in any existing customer order, it will be deactivated (set to Inactive) to protect order history and hidden from the storefront. Unordered products will be permanently removed."
        confirmLabel="Delete Product"
        cancelLabel="Cancel"
        variant="danger"
        loading={isSubmitting}
      />
    </>
  );
}
