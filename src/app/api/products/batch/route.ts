import { connection, type NextRequest } from 'next/server';
import { z } from 'zod';
import { apiSuccess, handleApiError } from '@/lib/api-utils';
import { getActiveProductsByIds } from '@/lib/services/product.service';

const batchProductsQuerySchema = z.object({
  ids: z
    .string()
    .max(3000, { error: 'Too many product IDs requested.' })
    .optional()
    .default(''),
});

/**
 * Public endpoint returning active products for a comma-separated list of product IDs.
 */
export async function GET(request: NextRequest) {
  try {
    await connection();
    const { ids } = batchProductsQuerySchema.parse({
      ids: request.nextUrl.searchParams.get('ids') ?? '',
    });

    const parsedIds = ids
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);

    if (parsedIds.length > 100) {
      return handleApiError(
        new z.ZodError([
          {
            code: 'custom',
            path: ['ids'],
            message: 'Cannot request more than 100 products at once.',
          },
        ])
      );
    }

    const items = await getActiveProductsByIds(parsedIds);
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
