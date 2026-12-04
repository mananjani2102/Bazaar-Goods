import { type NextRequest } from 'next/server';
import { z } from 'zod';
import { apiSuccess, handleApiError, parseJsonBody } from '@/lib/api-utils';
import { requireUser } from '@/lib/auth-helpers';
import {
  getUserCart,
  mergeGuestCart,
  replaceUserCart,
} from '@/lib/services/cart.service';
import { cartSyncSchema } from '@/lib/validations/cart';

const cartPutSchema = cartSyncSchema.extend({
  mode: z
    .enum(['replace', 'merge'], {
      error: 'Cart sync mode must be either "replace" or "merge".',
    })
    .default('replace'),
});

/**
 * Returns the authenticated user's persisted cart sanitized against live stock.
 */
export async function GET() {
  try {
    const user = await requireUser();
    const cart = await getUserCart(user.id);
    return apiSuccess(cart);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Replaces or merges the authenticated user's persisted cart items.
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await parseJsonBody(request);
    const { items, mode } = cartPutSchema.parse(body);

    const cart =
      mode === 'merge'
        ? await mergeGuestCart(user.id, items)
        : await replaceUserCart(user.id, items);

    return apiSuccess(cart);
  } catch (error) {
    return handleApiError(error);
  }
}
