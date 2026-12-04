import { connection, type NextRequest } from 'next/server';
import {
  apiSuccess,
  handleApiError,
  type IdRouteContext,
} from '@/lib/api-utils';
import { getVerifiedSessionUser } from '@/lib/auth-helpers';
import { NotFoundError, isValidObjectId } from '@/lib/errors';
import { listProductReviews } from '@/lib/services/review.service';

/**
 * Lists reviews and rating summary for a product.
 */
export async function GET(_request: NextRequest, context: IdRouteContext) {
  try {
    await connection();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw NotFoundError('Product not found.');
    }

    const sessionUser = await getVerifiedSessionUser();
    const reviews = await listProductReviews(id, {
      includeInactive: sessionUser?.role === 'ADMIN',
    });
    return apiSuccess(reviews);
  } catch (error) {
    return handleApiError(error);
  }
}
