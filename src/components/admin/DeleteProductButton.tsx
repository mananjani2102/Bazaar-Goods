'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteProductAction } from '@/actions/product.actions';
import { emitAdminProductFeedback } from '@/components/admin/AdminProductFilters';
import { Button } from '@/components/ui/Button';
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isBusy}
        onClick={() => setOpen(true)}
        aria-label={`Delete ${productName}`}
        className="h-7 border-[#FECACA] px-2.5 text-xs text-[#B91C1C] hover:bg-[#FEF2F2] active:bg-[#FEE2E2]"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Delete</span>
      </Button>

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
