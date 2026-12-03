import { z } from 'zod';
import { ORDER_STATUS_VALUES } from './order';

export const PRODUCT_SORT_VALUES = [
  'newest',
  'price_asc',
  'price_desc',
  'rating',
] as const;

export const ORDER_FILTER_VALUES = [
  'all',
  'active',
  'delivered',
  'cancelled',
  'returns',
  ...ORDER_STATUS_VALUES,
] as const;

function emptyStringToUndefined(value: unknown): unknown {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }
  return value;
}

const optionalTrimmedString = (maxLength = 120) =>
  z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .trim()
      .max(maxLength, { error: `Must be at most ${maxLength} characters.` })
      .optional()
  );

const optionalNonNegativeNumber = z.preprocess((value) => {
  const normalized = emptyStringToUndefined(value);
  if (normalized === undefined) {
    return undefined;
  }
  if (typeof normalized === 'number') {
    return normalized;
  }
  if (typeof normalized === 'string') {
    const parsed = Number(normalized);
    return Number.isNaN(parsed) ? normalized : parsed;
  }
  return normalized;
}, z.number({ error: 'Must be a valid number.' }).finite({ error: 'Must be a finite number.' }).min(0, { error: 'Must be 0 or greater.' }).optional());

function positiveIntWithDefault(defaultValue: number, maxValue?: number) {
  const base = z
    .number({ error: 'Must be a whole number.' })
    .int({ error: 'Must be a whole number.' })
    .min(1, { error: 'Must be at least 1.' });

  const bounded = maxValue
    ? base.max(maxValue, { error: `Must be at most ${maxValue}.` })
    : base;

  return z.preprocess((value) => {
    const normalized = emptyStringToUndefined(value);
    if (normalized === undefined) {
      return defaultValue;
    }
    if (typeof normalized === 'number') {
      return normalized;
    }
    if (typeof normalized === 'string') {
      const parsed = Number(normalized);
      return Number.isNaN(parsed) ? normalized : parsed;
    }
    return normalized;
  }, bounded);
}

export const productQuerySchema = z.object({
  search: optionalTrimmedString(120),
  category: optionalTrimmedString(100),
  subCategory: optionalTrimmedString(100),
  brand: optionalTrimmedString(100),
  minPrice: optionalNonNegativeNumber,
  maxPrice: optionalNonNegativeNumber,
  sort: z.preprocess(
    (value) => emptyStringToUndefined(value) ?? 'newest',
    z.enum(PRODUCT_SORT_VALUES, {
      error: 'Invalid product sort option.',
    })
  ),
  page: positiveIntWithDefault(1),
  limit: positiveIntWithDefault(12, 50),
});

export const orderQuerySchema = z.object({
  status: z.preprocess(
    emptyStringToUndefined,
    z
      .enum(ORDER_FILTER_VALUES, {
        error: 'Invalid order status filter.',
      })
      .optional()
  ),
  search: optionalTrimmedString(100),
  page: positiveIntWithDefault(1),
  limit: positiveIntWithDefault(12, 50),
});

export type ProductSortOption = (typeof PRODUCT_SORT_VALUES)[number];
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type OrderFilterOption = (typeof ORDER_FILTER_VALUES)[number];
export type OrderQueryInput = z.infer<typeof orderQuerySchema>;
