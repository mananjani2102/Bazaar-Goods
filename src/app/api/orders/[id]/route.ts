import { revalidatePath, revalidateTag } from 'next/cache';
import { type NextRequest } from 'next/server';
import {
  apiSuccess,
  handleApiError,
  parseJsonBody,
  type IdRouteContext,
} from '@/lib/api-utils';
import { requireUser } from '@/lib/auth-helpers';
import {
  getOrderByIdForActor,
  getOrderRevalidationTargets,
  transitionOrderStatus,
} from '@/lib/services/order.service';
import { orderStatusUpdateSchema } from '@/lib/validations/order';

function revalidateOrderPathsFromRoute(order: {
  id: string;
  items: ReadonlyArray<{ product: string }>;
}): void {
  const { paths, productIds } = getOrderRevalidationTargets(
    order.id,
    order.items
  );

  for (const path of paths) {
    revalidatePath(path);
  }
  revalidatePath('/categories/[...slug]', 'page');
  revalidatePath('/products/[id]', 'page');

  revalidateTag('products', { expire: 0 });
  revalidateTag('home', { expire: 0 });
  revalidateTag('categories', { expire: 0 });
  for (const productId of productIds) {
    revalidateTag(`product-${productId}`, { expire: 0 });
  }
}

/**
 * Fetches a single order by ID for its owner or an ADMIN.
 */
export async function GET(_request: NextRequest, context: IdRouteContext) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderByIdForActor(id, {
      id: user.id,
      role: user.role,
    });
    return apiSuccess(order);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Transitions an order status using the shared state machine and role/ownership rules.
 */
export async function PATCH(request: NextRequest, context: IdRouteContext) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const validated = orderStatusUpdateSchema.parse(body);

    const updated = await transitionOrderStatus({
      orderId: id,
      targetStatus: validated.status,
      actor: {
        id: user.id,
        role: user.role,
      },
      reason: validated.reason,
    });

    revalidateOrderPathsFromRoute(updated);

    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
