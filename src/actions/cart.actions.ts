'use server';

import { isAuthError, requireUser } from '@/lib/auth-helpers';
import { isAppError } from '@/lib/errors';
import {
  mergeGuestCart,
  replaceUserCart,
  type ServerCartResult,
} from '@/lib/services/cart.service';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import { cartSyncSchema } from '@/lib/validations/cart';
import type { ActionResult } from '@/types';

function mapCartActionError(error: unknown): ActionResult<ServerCartResult> {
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
    message: 'Unable to update your cart right now. Please try again.',
  };
}

/**
 * Merges guest localStorage cart items into the authenticated user's MongoDB cart.
 */
export async function syncGuestCartAction(
  guestItems: unknown
): Promise<ActionResult<ServerCartResult>> {
  try {
    const user = await requireUser();
    const parsed = cartSyncSchema.safeParse({ items: guestItems });

    if (!parsed.success) {
      return {
        success: false,
        message: 'Invalid cart items.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const mergedCart = await mergeGuestCart(user.id, parsed.data.items);
    return {
      success: true,
      message: 'Cart synced with your account.',
      data: mergedCart,
    };
  } catch (error) {
    return mapCartActionError(error);
  }
}

/**
 * Replaces the authenticated user's MongoDB cart with validated items hydrated from live stock.
 */
export async function updateDbCartAction(
  items: unknown
): Promise<ActionResult<ServerCartResult>> {
  try {
    const user = await requireUser();
    const parsed = cartSyncSchema.safeParse({ items });

    if (!parsed.success) {
      return {
        success: false,
        message: 'Invalid cart items.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const savedCart = await replaceUserCart(user.id, parsed.data.items);
    return {
      success: true,
      message: 'Cart saved.',
      data: savedCart,
    };
  } catch (error) {
    return mapCartActionError(error);
  }
}
