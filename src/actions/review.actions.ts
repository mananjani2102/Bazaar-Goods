'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { isAuthError, requireUser } from '@/lib/auth-helpers';
import { isAppError, isValidObjectId } from '@/lib/errors';
import {
  createReview,
  deleteReview,
  updateReview,
} from '@/lib/services/review.service';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import { reviewInputSchema } from '@/lib/validations/review';
import type { ActionResult, SerializedReview } from '@/types';

function mapReviewActionError<T = undefined>(
  error: unknown,
  fallbackMessage: string
): ActionResult<T> {
  if (isAuthError(error)) {
    return {
      success: false,
      message: error.message,
    };
  }

  if (isAppError(error)) {
    return {
      success: false,
      message: error.message,
      ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
    };
  }

  return {
    success: false,
    message: fallbackMessage,
  };
}

function revalidateReviewPaths(productId: string): void {
  revalidatePath(`/products/${productId}`);
  revalidatePath('/products');
  revalidatePath('/');
  revalidatePath('/categories/[...slug]', 'page');

  updateTag('products');
  updateTag('home');
  if (isValidObjectId(productId)) {
    updateTag(`product-${productId}`);
  }
}

/**
 * Authenticates the user, validates review input, creates a verified-buyer review,
 * recalculates the product rating aggregate, and revalidates storefront paths.
 */
export async function createReviewAction(
  productId: string,
  input: { rating: number; comment: string }
): Promise<ActionResult<SerializedReview>> {
  try {
    const user = await requireUser();
    const parsed = reviewInputSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: 'Please fix the highlighted review fields.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const created = await createReview(user.id, productId, parsed.data);
    revalidateReviewPaths(created.product);

    return {
      success: true,
      message: 'Review published',
      data: created,
    };
  } catch (error) {
    return mapReviewActionError<SerializedReview>(
      error,
      'Unable to publish your review right now. Please try again.'
    );
  }
}

/**
 * Authenticates the user, validates review input, updates the user's own review,
 * recalculates the product rating aggregate, and revalidates storefront paths.
 */
export async function updateReviewAction(
  reviewId: string,
  productId: string,
  input: { rating: number; comment: string }
): Promise<ActionResult<SerializedReview>> {
  try {
    const user = await requireUser();
    const parsed = reviewInputSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: 'Please fix the highlighted review fields.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const updated = await updateReview(user.id, reviewId, parsed.data);
    revalidateReviewPaths(updated.product || productId);

    return {
      success: true,
      message: 'Review updated',
      data: updated,
    };
  } catch (error) {
    return mapReviewActionError<SerializedReview>(
      error,
      'Unable to update your review right now. Please try again.'
    );
  }
}

/**
 * Authenticates the user, deletes the user's own review,
 * recalculates the product rating aggregate, and revalidates storefront paths.
 */
export async function deleteReviewAction(
  reviewId: string,
  productId: string
): Promise<ActionResult<{ deleted: true; productId: string }>> {
  try {
    const user = await requireUser();
    const result = await deleteReview(user.id, reviewId);
    revalidateReviewPaths(result.productId || productId);

    return {
      success: true,
      message: 'Review deleted',
      data: result,
    };
  } catch (error) {
    return mapReviewActionError<{ deleted: true; productId: string }>(
      error,
      'Unable to delete your review right now. Please try again.'
    );
  }
}
