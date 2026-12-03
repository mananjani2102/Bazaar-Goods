import { z } from 'zod';

function isValidProductImagePath(value: string): boolean {
  if (value.startsWith('/images/')) {
    return (
      value.length > '/images/'.length &&
      !value.includes('..') &&
      !/\s/.test(value)
    );
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const productImageSchema = z
  .string()
  .trim()
  .min(1, { error: 'Image URL cannot be empty.' })
  .max(1000, { error: 'Image URL is too long.' })
  .refine(isValidProductImagePath, {
    error: 'Each image must be a valid http(s) URL or a /images/... path.',
  });

export const productVariantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'Variant name is required.' })
    .max(60, { error: 'Variant name must be at most 60 characters.' }),
  options: z
    .array(
      z
        .string()
        .trim()
        .min(1, { error: 'Variant option cannot be empty.' })
        .max(80, { error: 'Variant option must be at most 80 characters.' })
    )
    .min(1, { error: 'Each variant must include at least one option.' }),
});

const productBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'Product name must be at least 2 characters.' })
    .max(160, { error: 'Product name must be at most 160 characters.' }),
  description: z
    .string()
    .trim()
    .min(10, { error: 'Description must be at least 10 characters.' })
    .max(4000, { error: 'Description must be at most 4000 characters.' }),
  price: z
    .number({ error: 'Price must be a valid number.' })
    .finite({ error: 'Price must be a finite number.' })
    .min(0, { error: 'Price cannot be negative.' }),
  stock: z
    .number({ error: 'Stock must be a valid number.' })
    .int({ error: 'Stock must be a whole number.' })
    .min(0, { error: 'Stock cannot be negative.' }),
  category: z
    .string()
    .trim()
    .min(1, { error: 'Category is required.' })
    .max(100, { error: 'Category must be at most 100 characters.' }),
  subCategory: z
    .string()
    .trim()
    .min(1, { error: 'Subcategory is required.' })
    .max(100, { error: 'Subcategory must be at most 100 characters.' }),
  brand: z
    .string()
    .trim()
    .min(1, { error: 'Brand is required.' })
    .max(100, { error: 'Brand must be at most 100 characters.' }),
  images: z
    .array(productImageSchema)
    .max(10, { error: 'You can attach at most 10 images.' }),
  variants: z
    .array(productVariantSchema)
    .max(10, { error: 'You can define at most 10 variant groups.' }),
  isActive: z.boolean({ error: 'Active status must be true or false.' }),
});

export const productCreateSchema = productBaseSchema.extend({
  images: productBaseSchema.shape.images.default([]),
  variants: productBaseSchema.shape.variants.default([]),
  isActive: productBaseSchema.shape.isActive.default(true),
});

export const productUpdateSchema = productCreateSchema;

export const productPatchSchema = productBaseSchema.partial();

export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductCreateFormValues = z.input<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductPatchInput = z.infer<typeof productPatchSchema>;
