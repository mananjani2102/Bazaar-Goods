import { type NextRequest } from 'next/server';
import {
  apiSuccess,
  handleApiError,
  searchParamsToObject,
} from '@/lib/api-utils';
import { requireUser } from '@/lib/auth-helpers';
import {
  listAdminOrders,
  listUserOrders,
  type UserOrderFilter,
} from '@/lib/services/order.service';
import { orderQuerySchema } from '@/lib/validations/query';

const USER_ORDER_FILTERS = new Set<UserOrderFilter>([
  'all',
  'active',
  'delivered',
  'cancelled',
  'returns',
]);

function toUserOrderFilter(status?: string): UserOrderFilter {
  if (status && USER_ORDER_FILTERS.has(status as UserOrderFilter)) {
    return status as UserOrderFilter;
  }
  return 'all';
}

/**
 * Lists orders for the authenticated actor (own orders for USER; all orders for ADMIN unless restricted).
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const rawQuery = searchParamsToObject(request.nextUrl.searchParams);
    const query = orderQuerySchema.parse(rawQuery);
    const restrictToOwn =
      rawQuery.scope === 'own' ||
      rawQuery.own === 'true' ||
      rawQuery.mine === 'true';

    if (user.role === 'ADMIN' && !restrictToOwn) {
      const orders = await listAdminOrders(query);
      return apiSuccess(orders);
    }

    const orders = await listUserOrders(
      user.id,
      toUserOrderFilter(query.status),
      query.page,
      query.limit
    );
    return apiSuccess(orders);
  } catch (error) {
    return handleApiError(error);
  }
}
