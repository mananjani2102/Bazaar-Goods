import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAuthError } from '@/lib/auth-helpers';
import { BadRequestError, isAppError, isValidObjectId } from '@/lib/errors';
import { formatZodFieldErrors } from '@/lib/validations/auth';

export interface IdRouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Parses a JSON request body and converts syntax or empty-body failures into a 400 AppError.
 */
export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw BadRequestError(
      'Malformed JSON in request body',
      undefined,
      'MALFORMED_JSON'
    );
  }
}

/**
 * Builds a uniform JSON success response for Route Handlers.
 */
export function apiSuccess<T>(data: T, status: 200 | 201 = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

/**
 * Maps AppError, AuthError, ZodError, and unexpected errors into safe JSON HTTP responses.
 */
export function handleApiError(error: unknown): NextResponse {
  if (isAppError(error)) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      },
      { status: error.statusCode }
    );
  }

  if (isAuthError(error)) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: error.status }
    );
  }

  if (error instanceof z.ZodError) {
    return NextResponse.json(
      {
        success: false,
        message: 'Validation failed',
        fieldErrors: formatZodFieldErrors(error),
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: 'An unexpected error occurred',
    },
    { status: 500 }
  );
}

/**
 * Converts URLSearchParams into a plain key-value record for Zod query validation.
 */
export function searchParamsToObject(
  searchParams: URLSearchParams
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of searchParams.entries()) {
    result[key] = value;
  }
  return result;
}

/**
 * Revalidates storefront paths affected by product catalog mutations.
 */
export function revalidateStorefrontProductPaths(productId?: string): void {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/products/[id]', 'page');
  if (productId && isValidObjectId(productId)) {
    revalidatePath(`/products/${productId}`);
    revalidateTag(`product-${productId}`, { expire: 0 });
  }
  revalidatePath('/categories');
  revalidatePath('/categories', 'layout');
  revalidatePath('/categories/[...slug]', 'page');

  revalidateTag('products', { expire: 0 });
  revalidateTag('home', { expire: 0 });
  revalidateTag('categories', { expire: 0 });
}
