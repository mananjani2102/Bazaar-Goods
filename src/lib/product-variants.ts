import type { ProductVariant } from '@/types';

/**
 * Filters out variants that have no selectable options.
 */
export function getValidVariants(
  variants: ProductVariant[]
): ProductVariant[] {
  return variants.filter(
    (variant) => Array.isArray(variant.options) && variant.options.length > 0
  );
}

/**
 * Returns true when a product has no variants or every variant has only a single option.
 */
export function hasSingleOrNoVariant(variants: ProductVariant[]): boolean {
  const validVariants = getValidVariants(variants);
  if (validVariants.length === 0) {
    return true;
  }
  return validVariants.every((variant) => variant.options.length === 1);
}

/**
 * Computes the deterministic default variant label shared by ProductCard and ProductDetailActions.
 */
export function getDefaultVariantLabel(variants: ProductVariant[]): string {
  const validVariants = getValidVariants(variants);
  if (validVariants.length === 0) {
    return 'Standard';
  }
  return validVariants
    .map((variant) => variant.options[0] ?? '')
    .filter(Boolean)
    .join(' / ');
}
