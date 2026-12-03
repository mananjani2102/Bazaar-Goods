import { z } from 'zod';
import type { OrderStatus } from '@/types';

export const ORDER_STATUS_VALUES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REJECTED',
  'RETURN_REQUESTED',
  'RETURNED',
  'RETURN_REJECTED',
] as const satisfies readonly OrderStatus[];

function isValidPhoneNumber(value: string): boolean {
  if (!/^\+?[0-9\s()-]+$/.test(value)) {
    return false;
  }
  const digitCount = value.replace(/\D/g, '').length;
  return digitCount >= 10 && digitCount <= 15;
}

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, { error: 'Full name must be at least 2 characters.' })
    .max(100, { error: 'Full name must be at most 100 characters.' }),
  phone: z
    .string()
    .trim()
    .refine(isValidPhoneNumber, {
      error: 'Please enter a valid phone number with 10 to 15 digits.',
    }),
  addressLine: z
    .string()
    .trim()
    .min(5, { error: 'Address line must be at least 5 characters.' })
    .max(250, { error: 'Address line must be at most 250 characters.' }),
  city: z
    .string()
    .trim()
    .min(2, { error: 'City must be at least 2 characters.' })
    .max(80, { error: 'City must be at most 80 characters.' }),
  state: z
    .string()
    .trim()
    .min(2, { error: 'State must be at least 2 characters.' })
    .max(80, { error: 'State must be at most 80 characters.' }),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{5,10}$/, {
      error: 'Pincode must be 5 to 10 letters or digits.',
    }),
});

export const checkoutSchema = z.object({
  shippingAddress: shippingAddressSchema,
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES, {
    error: 'Invalid order status.',
  }),
  reason: z
    .string()
    .trim()
    .max(500, { error: 'Reason must be at most 500 characters.' })
    .optional(),
});

export const orderReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, { error: 'Please provide a reason of at least 5 characters.' })
    .max(500, { error: 'Reason must be at most 500 characters.' }),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
export type OrderReasonInput = z.infer<typeof orderReasonSchema>;
