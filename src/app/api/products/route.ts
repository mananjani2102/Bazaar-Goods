import { connection, type NextRequest } from 'next/server';
import {
  apiSuccess,
  handleApiError,
  parseJsonBody,
  revalidateStorefrontProductPaths,
  searchParamsToObject,
} from '@/lib/api-utils';
import { getVerifiedSessionUser, requireAdmin } from '@/lib/auth-helpers';
import { createProduct, listProducts } from '@/lib/services/product.service';
import { productCreateSchema } from '@/lib/validations/product';
import { productQuerySchema } from '@/lib/validations/query';

/**
 * Lists catalog products with validated filtering, sorting, and pagination.
 */
export async function GET(request: NextRequest) {
  try {
    await connection();
    const rawQuery = searchParamsToObject(request.nextUrl.searchParams);
    const query = productQuerySchema.parse(rawQuery);
    const wantsInactive =
      request.nextUrl.searchParams.get('includeInactive') === 'true';
    let includeInactive = false;

    if (wantsInactive) {
      const sessionUser = await getVerifiedSessionUser();
      includeInactive = sessionUser?.role === 'ADMIN';
    }

    const result = await listProducts(query, { includeInactive });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates a new product (ADMIN only) and revalidates storefront pages.
 */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await parseJsonBody(request);
    const validated = productCreateSchema.parse(body);
    const created = await createProduct(validated);
    revalidateStorefrontProductPaths(created.id);
    return apiSuccess(created, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
