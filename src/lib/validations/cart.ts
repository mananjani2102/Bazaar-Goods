import { z } from 'zod';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export const cartItemInputSchema = z.object({
  productId: z
    .string()
    .trim()
    .regex(OBJECT_ID_REGEX, { error: 'Invalid product ID.' }),
  variant: z
    .string()
    .trim()
    .max(200, { error: 'Variant selection is too long.' })
    .default(''),
  quantity: z
    .number({ error: 'Quantity must be a whole number.' })
    .int({ error: 'Quantity must be a whole number.' })
    .min(1, { error: 'Quantity must be at least 1.' })
    .max(99, { error: 'Quantity cannot exceed 99 per item.' }),
});

export const cartSyncSchema = z.object({
  items: z
    .array(cartItemInputSchema)
    .max(100, { error: 'Cart cannot contain more than 100 line items.' }),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartItemFormValues = z.input<typeof cartItemInputSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
export type CartSyncFormValues = z.input<typeof cartSyncSchema>;
