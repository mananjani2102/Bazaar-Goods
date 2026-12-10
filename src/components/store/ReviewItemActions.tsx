'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteReviewAction } from '@/actions/review.actions';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ReviewForm } from './ReviewForm';

export interface ReviewItemActionsProps {
  reviewId: string;
  productId: string;
  initialRating: number;
  initialComment: string;
  children: React.ReactNode;
}

export function ReviewItemActions({
  reviewId,
  productId,
  initialRating,
  initialComment,
  children,
}: ReviewItemActionsProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = React.useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isRefreshing, startRefreshTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>();

  const isBusy = isDeleting || isRefreshing;

  async function handleDeleteConfirm() {
    if (isBusy) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage(undefined);

    try {
      const result = await deleteReviewAction(reviewId, productId);
      setIsDeleteDialogOpen(false);

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      startRefreshTransition(() => {
        router.refresh();
      });
    } catch {
      setIsDeleteDialogOpen(false);
      setErrorMessage('Unable to delete your review right now. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  }

  if (isEditing) {
    return (
      <div className="mt-3">
        <ReviewForm
          productId={productId}
          mode="edit"
          reviewId={reviewId}
          initialRating={initialRating}
          initialComment={initialComment}
          onCancel={() => {
            setErrorMessage(undefined);
            setIsEditing(false);
          }}
          onSuccess={() => {
            setErrorMessage(undefined);
            setIsEditing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      {children}

      {errorMessage ? (
        <Alert variant="error" title="Action failed" className="mt-3">
          {errorMessage}
        </Alert>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EFECE6] pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          onClick={() => {
            setErrorMessage(undefined);
            setIsEditing(true);
          }}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          loading={isBusy}
          onClick={() => {
            setErrorMessage(undefined);
            setIsDeleteDialogOpen(true);
          }}
          className="border-[#F0C4C6] text-[#9B2226] hover:border-[#9B2226] hover:bg-[#FCEEEE]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Delete</span>
        </Button>
      </div>

      <ConfirmDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteDialogOpen(false);
          }
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete review"
        description="Are you sure you want to delete your review? This action cannot be undone and the product rating will be recalculated."
        confirmLabel="Delete Review"
        cancelLabel="Cancel"
        variant="danger"
        loading={isBusy}
      />
    </div>
  );
}
