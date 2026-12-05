'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Banknote, Lock, MapPin, Truck } from 'lucide-react';
import { placeOrderAction } from '@/actions/order.actions';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ProductImage } from '@/components/ui/ProductImage';
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from '@/lib/config';
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from '@/lib/validations/order';
import type { CartItemDTO } from '@/types';

export interface CheckoutFormProps {
  items: CartItemDTO[];
  subtotal: number;
  shippingFee: number;
  total: number;
  warnings?: string[];
  defaultFullName?: string;
}

const SHIPPING_ADDRESS_FIELDS = new Set<keyof ShippingAddressInput>([
  'fullName',
  'phone',
  'addressLine',
  'city',
  'state',
  'pincode',
]);

function isShippingAddressField(
  field: string
): field is keyof ShippingAddressInput {
  return SHIPPING_ADDRESS_FIELDS.has(field as keyof ShippingAddressInput);
}

function isNextRedirectError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const digest =
    'digest' in error && typeof error.digest === 'string' ? error.digest : '';
  return (
    digest.startsWith('NEXT_REDIRECT;') ||
    (error instanceof Error && error.message === 'NEXT_REDIRECT')
  );
}

export function CheckoutForm({
  items,
  subtotal,
  shippingFee,
  total,
  warnings = [],
  defaultFullName = '',
}: CheckoutFormProps) {
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const submitLockRef = React.useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultFullName.trim(),
      phone: '',
      addressLine: '',
      city: '',
      state: '',
      pincode: '',
    },
  });

  const isBusy = isSubmitting || isRedirecting;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  async function submitOrder(values: ShippingAddressInput) {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setServerError(undefined);

    try {
      const result = await placeOrderAction(values);

      if (result && !result.success) {
        submitLockRef.current = false;

        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (isShippingAddressField(field) && messages.length > 0) {
              setError(field, { message: messages[0] });
            }
          }
        }

        setServerError(result.message);
        return;
      }

      setIsRedirecting(true);
    } catch (error) {
      if (isNextRedirectError(error)) {
        setIsRedirecting(true);
        return;
      }

      submitLockRef.current = false;
      setServerError(
        'Unable to place your order right now. Please try again.'
      );
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current) {
      return;
    }
    void handleSubmit(submitOrder)(event);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="space-y-6"
      aria-label="Checkout form"
    >
      {warnings.length > 0 ? (
        <Alert variant="warning" title="Cart updated before checkout">
          <ul className="list-disc space-y-1 pl-4">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="error" title="Unable to place order">
          {serverError}
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle>Shipping Address</CardTitle>
              </div>
              <CardDescription>
                Enter the delivery address where your Cash on Delivery order
                should arrive.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  type="text"
                  autoComplete="name"
                  placeholder="Recipient full name"
                  required
                  disabled={isBusy}
                  error={errors.fullName?.message}
                  {...register('fullName')}
                />

                <Input
                  label="Phone number"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 9876543210"
                  hint="10 to 15 digits for delivery updates."
                  required
                  disabled={isBusy}
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <Input
                label="Address line"
                type="text"
                autoComplete="street-address"
                placeholder="House number, street, apartment, or landmark"
                required
                disabled={isBusy}
                error={errors.addressLine?.message}
                {...register('addressLine')}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input
                  label="City"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Bengaluru"
                  required
                  disabled={isBusy}
                  error={errors.city?.message}
                  {...register('city')}
                />

                <Input
                  label="State"
                  type="text"
                  autoComplete="address-level1"
                  placeholder="Karnataka"
                  required
                  disabled={isBusy}
                  error={errors.state?.message}
                  {...register('state')}
                />

                <Input
                  label="Pincode"
                  type="text"
                  autoComplete="postal-code"
                  placeholder="560001"
                  required
                  disabled={isBusy}
                  error={errors.pincode?.message}
                  {...register('pincode')}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Banknote className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle>Payment Method</CardTitle>
              </div>
              <CardDescription>
                All orders are settled in cash at the time of delivery.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex items-start gap-3 rounded-md border border-accent bg-accent-subtle p-4">
                <input
                  id="payment-method-cod"
                  name="paymentMethod"
                  type="radio"
                  value="COD"
                  checked
                  readOnly
                  className="mt-1 h-4 w-4 shrink-0 accent-[#1e4d40]"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="payment-method-cod"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Cash on Delivery (COD)
                  </label>
                  <p className="text-xs leading-5 text-secondary">
                    Pay {formatCurrency(total)} in cash when your package is
                    delivered. No card details or online payment are collected.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside aria-label="Order summary" className="lg:col-span-5">
          <Card surface="subtle">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Order Summary</CardTitle>
                <CardDescription>
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your
                  order
                </CardDescription>
              </div>
              <Link
                href="/cart"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit cart</span>
              </Link>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="divide-y divide-border" aria-label="Order items">
                {items.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  return (
                    <li
                      key={`${item.productId}::${item.variant}`}
                      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="w-14 shrink-0">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          name={item.name}
                          sizes="56px"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-medium text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs text-secondary">
                          Variant: {item.variant || 'Standard'}
                        </p>
                        <p className="text-xs text-secondary">
                          Qty: {item.quantity} ({formatCurrency(item.price)}{' '}
                          each)
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                        {formatCurrency(lineTotal)}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <dl className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-secondary">
                    Subtotal ({totalItems}{' '}
                    {totalItems === 1 ? 'item' : 'items'})
                  </dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <dt className="text-secondary">Shipping fee</dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border pt-3 text-base font-semibold text-foreground">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatCurrency(total)}</dd>
                </div>
              </dl>

              <div className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-xs text-secondary">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <p>
                  {shippingFee === 0
                    ? `Free shipping applied (orders of ${formatCurrency(FREE_SHIPPING_THRESHOLD)} or more).`
                    : `Standard delivery fee applied. Orders of ${formatCurrency(FREE_SHIPPING_THRESHOLD)} or more ship free.`}
                </p>
              </div>
            </CardContent>

            <CardFooter className="flex-col items-stretch gap-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isBusy}
                disabled={isBusy}
                className="w-full"
              >
                {isBusy ? 'Placing order...' : 'Place Order'}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-secondary">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Final totals and stock are verified on the server when you
                  place your order.
                </span>
              </p>
            </CardFooter>
          </Card>
        </aside>
      </div>
    </form>
  );
}
