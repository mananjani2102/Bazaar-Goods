import { connection, type NextRequest, NextResponse } from 'next/server';
import {
  apiSuccess,
  handleApiError,
  parseJsonBody,
  revalidateStorefrontProductPaths,
  type IdRouteContext,
} from '@/lib/api-utils';
import { getVerifiedSessionUser, requireAdmin } from '@/lib/auth-helpers';
import { NotFoundError, isValidObjectId } from '@/lib/errors';
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from '@/lib/services/product.service';
import {
  productPatchSchema,
  productUpdateSchema,
} from '@/lib/validations/product';

/**
 * Fetches a single product by ID (inactive products are visible only to verified ADMINs).
 */
export async function GET(_request: NextRequest, context: IdRouteContext) {
  try {
    await connection();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw NotFoundError('Product not found.');
    }

    const sessionUser = await getVerifiedSessionUser();
    const product = await getProductById(id, {
      includeInactive: sessionUser?.role === 'ADMIN',
    });
    return apiSuccess(product);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Replaces a product document (ADMIN only) and revalidates storefront pages.
 */
export async function PUT(request: NextRequest, context: IdRouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const validated = productUpdateSchema.parse(body);
    const updated = await updateProduct(id, validated, { partial: false });
    revalidateStorefrontProductPaths(updated.id);
    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Partially updates a product document (ADMIN only) and revalidates storefront pages.
 */
export async function PATCH(request: NextRequest, context: IdRouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const validated = productPatchSchema.parse(body);
    const updated = await updateProduct(id, validated, { partial: true });
    revalidateStorefrontProductPaths(updated.id);
    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Deletes (or soft-deletes if ordered) a product (ADMIN only) and returns 204 No Content.
 */
export async function DELETE(_request: NextRequest, context: IdRouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await deleteProduct(id);
    revalidateStorefrontProductPaths(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
