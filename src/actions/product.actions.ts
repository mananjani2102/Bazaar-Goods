'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { isAuthError, requireAdmin } from '@/lib/auth-helpers';
import { isAppError, isValidObjectId } from '@/lib/errors';
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from '@/lib/services/product.service';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import {
  productCreateSchema,
  productUpdateSchema,
} from '@/lib/validations/product';
import type { ActionResult } from '@/types';

function mapProductActionError<T = undefined>(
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

  if (error instanceof z.ZodError) {
    return {
      success: false,
      message: 'Please fix the highlighted product fields.',
      fieldErrors: formatZodFieldErrors(error),
    };
  }

  return {
    success: false,
    message: fallbackMessage,
  };
}

function revalidateProductPaths(productId?: string): void {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/products/[id]', 'page');
  revalidatePath('/categories');
  revalidatePath('/categories', 'layout');
  revalidatePath('/categories/[...slug]', 'page');
  revalidatePath('/admin');
  revalidatePath('/admin/products');

  updateTag('products');
  updateTag('home');
  updateTag('categories');

  if (productId && isValidObjectId(productId)) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
    updateTag(`product-${productId}`);
  }
}

/**
 * Authenticates an ADMIN, validates product input, creates the product,
 * and revalidates storefront and admin catalog paths.
 */
export async function createProductAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = productCreateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Please fix the highlighted product fields.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const created = await createProduct(parsed.data);
    revalidateProductPaths(created.id);

    return {
      success: true,
      message: 'Product created',
      data: { id: created.id },
    };
  } catch (error) {
    return mapProductActionError<{ id: string }>(
      error,
      'Unable to create product right now. Please try again.'
    );
  }
}

/**
 * Authenticates an ADMIN, validates full product replacement input, updates the product,
 * revalidates storefront and admin paths, and redirects to /admin/products.
 * Designed to be bound via `updateProductAction.bind(null, product.id)`.
 */
export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = productUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Please fix the highlighted product fields.',
        fieldErrors: formatZodFieldErrors(parsed.error),
      };
    }

    const updated = await updateProduct(id, parsed.data, { partial: false });
    revalidateProductPaths(updated.id);
  } catch (error) {
    return mapProductActionError<{ id: string }>(
      error,
      'Unable to update product right now. Please try again.'
    );
  }

  redirect('/admin/products');
}

/**
 * Authenticates an ADMIN and deletes (or soft-deletes if referenced by any order) a product,
 * then revalidates storefront and admin paths.
 */
export async function deleteProductAction(
  id: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdmin();

    const result = await deleteProduct(id);
    revalidateProductPaths(id);

    return {
      success: true,
      message: result.softDeleted
        ? 'Product deactivated to preserve order history'
        : 'Product deleted',
      data: { softDeleted: result.softDeleted },
    };
  } catch (error) {
    return mapProductActionError<{ softDeleted: boolean }>(
      error,
      'Unable to delete product right now. Please try again.'
    );
  }
}
