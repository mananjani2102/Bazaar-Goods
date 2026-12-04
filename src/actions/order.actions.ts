'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { isAuthError, requireAdmin, requireUser } from '@/lib/auth-helpers';
import { isAppError } from '@/lib/errors';
import { ORDER_STATUS_META } from '@/lib/order-status';
import {
  getOrderRevalidationTargets,
  placeOrder,
  transitionOrderStatus,
} from '@/lib/services/order.service';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import {
  orderReasonSchema,
  orderStatusUpdateSchema,
  shippingAddressSchema,
} from '@/lib/validations/order';
import type { ActionResult, OrderStatus, SerializedOrder } from '@/types';

function mapOrderActionError<T = undefined>(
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

function revalidateOrderMutation(order: Pick<SerializedOrder, 'id' | 'items'>): void {
  const { paths, productIds } = getOrderRevalidationTargets(
    order.id,
    order.items
  );

  for (const path of paths) {
    revalidatePath(path);
  }
  revalidatePath('/categories/[...slug]', 'page');
  revalidatePath('/products/[id]', 'page');

  updateTag('products');
  updateTag('home');
  updateTag('categories');
  for (const productId of productIds) {
    updateTag(`product-${productId}`);
  }
}

async function runUserReasonTransition(
  orderId: string,
  targetStatus: 'CANCELLED' | 'RETURN_REQUESTED',
  reason: string,
  successMessage: string
): Promise<ActionResult<SerializedOrder>> {
  try {
    const user = await requireUser();
    const parsed = orderReasonSchema.safeParse({ reason });

    if (!parsed.success) {
      const fieldErrors = formatZodFieldErrors(parsed.error);
      return {
        success: false,
        message:
          fieldErrors.reason?.[0] ??
          'Please provide a reason of at least 5 characters.',
        fieldErrors,
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      targetStatus,
      actor: { id: user.id, role: user.role },
      reason: parsed.data.reason,
    });

    revalidateOrderMutation(updated);

    return {
      success: true,
      message: successMessage,
      data: updated,
    };
  } catch (error) {
    return mapOrderActionError<SerializedOrder>(
      error,
      'Unable to update order status right now. Please try again.'
    );
  }
}

/**
 * Authenticates the user, validates the shipping address, places a Cash on Delivery order
 * from the database cart, revalidates affected routes, and redirects to the order success page.
 */
export async function placeOrderAction(input: unknown): Promise<ActionResult> {
  let createdOrderId: string | null = null;

  try {
    const user = await requireUser();
    const parsed = shippingAddressSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: 'Please fix the highlighted shipping address fields.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const order = await placeOrder(
      { id: user.id, role: user.role },
      parsed.data
    );

    revalidateOrderMutation(order);
    createdOrderId = order.id;
  } catch (error) {
    return mapOrderActionError(
      error,
      'Unable to place your order right now. Please try again.'
    );
  }

  redirect(`/orders/${createdOrderId}/success`);
}

/**
 * Cancels an eligible PENDING or CONFIRMED order owned by the signed-in user with a required reason.
 */
export async function cancelOrderAction(
  orderId: string,
  reason: string
): Promise<ActionResult<SerializedOrder>> {
  return runUserReasonTransition(
    orderId,
    'CANCELLED',
    reason,
    'Order cancelled successfully.'
  );
}

/**
 * Submits a return request for a DELIVERED order within the return window with a required reason.
 */
export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult<SerializedOrder>> {
  return runUserReasonTransition(
    orderId,
    'RETURN_REQUESTED',
    reason,
    'Return request submitted successfully.'
  );
}

/**
 * Transitions an order status on behalf of an authenticated ADMIN user.
 */
export async function updateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<SerializedOrder>> {
  try {
    const admin = await requireAdmin();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: targetStatus,
      reason,
    });

    if (!parsed.success) {
      const fieldErrors = formatZodFieldErrors(parsed.error);
      return {
        success: false,
        message:
          fieldErrors.reason?.[0] ??
          fieldErrors.status?.[0] ??
          'Invalid order status update.',
        fieldErrors,
      };
    }

    const updated = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.status,
      actor: { id: admin.id, role: admin.role },
      reason: parsed.data.reason,
    });

    revalidateOrderMutation(updated);

    return {
      success: true,
      message: `Order status updated to ${ORDER_STATUS_META[updated.status].label}.`,
      data: updated,
    };
  } catch (error) {
    return mapOrderActionError<SerializedOrder>(
      error,
      'Unable to update order status right now. Please try again.'
    );
  }
}
