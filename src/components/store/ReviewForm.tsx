'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  createReviewAction,
  updateReviewAction,
} from '@/actions/review.actions';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import { reviewInputSchema } from '@/lib/validations/review';
import { StarRatingInput } from './StarRatingInput';

export interface ReviewFormProps {
  productId: string;
  mode: 'create' | 'edit';
  reviewId?: string;
  initialRating?: number;
  initialComment?: string;
  onCancel?: () => void;
  onSuccess?: () => void;
}

interface ReviewFieldErrors {
  rating?: string;
  comment?: string;
}

export function ReviewForm({
  productId,
  mode,
  reviewId,
  initialRating = 0,
  initialComment = '',
  onCancel,
  onSuccess,
}: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = React.useState<number>(initialRating);
  const [comment, setComment] = React.useState<string>(initialComment);
  const [fieldErrors, setFieldErrors] = React.useState<ReviewFieldErrors>({});
  const [formError, setFormError] = React.useState<string | undefined>();
  const [successMessage, setSuccessMessage] = React.useState<
    string | undefined
  >();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isRefreshing, startRefreshTransition] = React.useTransition();

  const isBusy = isSubmitting || isRefreshing;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    setFormError(undefined);
    setSuccessMessage(undefined);

    const parsed = reviewInputSchema.safeParse({
      rating,
      comment,
    });

    if (!parsed.success) {
      const errors = formatZodFieldErrors(parsed.error);
      setFieldErrors({
        rating: errors.rating?.[0],
        comment: errors.comment?.[0],
      });
      return;
    }

    if (mode === 'edit' && !reviewId) {
      setFormError('Unable to identify the review being edited.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result =
        mode === 'create'
          ? await createReviewAction(productId, parsed.data)
          : await updateReviewAction(reviewId as string, productId, parsed.data);

      if (!result.success) {
        setFormError(result.message);
        if (result.fieldErrors) {
          setFieldErrors({
            rating: result.fieldErrors.rating?.[0],
            comment: result.fieldErrors.comment?.[0],
          });
        }
        return;
      }

      setSuccessMessage(result.message);
      startRefreshTransition(() => {
        router.refresh();
        onSuccess?.();
      });
    } catch {
      setFormError('Unable to save your review right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-lg border border-border bg-surface p-4"
    >
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground">
          {mode === 'create' ? 'Write a review' : 'Edit your review'}
        </h3>
        <p className="text-xs text-secondary">
          Share your experience with this delivered product.
        </p>
      </div>

      {formError ? (
        <Alert variant="error" title="Could not save review">
          {formError}
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert variant="success">{successMessage}</Alert>
      ) : null}

      <StarRatingInput
        value={rating}
        onChange={(nextRating) => {
          setRating(nextRating);
          if (fieldErrors.rating) {
            setFieldErrors((prev) => ({ ...prev, rating: undefined }));
          }
        }}
        disabled={isBusy}
        error={fieldErrors.rating}
      />

      <Textarea
        label="Your review"
        required
        rows={4}
        maxLength={1500}
        value={comment}
        onChange={(event) => {
          setComment(event.target.value);
          if (fieldErrors.comment) {
            setFieldErrors((prev) => ({ ...prev, comment: undefined }));
          }
        }}
        placeholder="Describe product quality, fit, or performance after delivery."
        hint={`${comment.trim().length}/1500 characters (minimum 5)`}
        error={fieldErrors.comment}
        disabled={isBusy}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" variant="primary" size="md" loading={isBusy}>
          {mode === 'create' ? 'Submit Review' : 'Save Changes'}
        </Button>

        {mode === 'edit' && onCancel ? (
          <Button
            type="button"
            variant="outline"
            size="md"
            disabled={isBusy}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
