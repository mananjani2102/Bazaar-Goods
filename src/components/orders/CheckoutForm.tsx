'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  Banknote,
  Check,
  ChevronDown,
  ShoppingBag,
} from 'lucide-react';
import { placeOrderAction } from '@/actions/order.actions';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProductImage } from '@/components/ui/ProductImage';
import { cn } from '@/lib/cn';
import { RETURN_WINDOW_DAYS, formatCurrency } from '@/lib/config';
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

function OrderSummaryItems({
  items,
  className,
}: {
  items: CartItemDTO[];
  className?: string;
}) {
  return (
    <ul
      aria-label="Order items"
      className={cn('divide-y divide-[#EFECE6]', className)}
    >
      {items.map((item) => {
        const lineTotal = item.price * item.quantity;
        return (
          <li
            key={`${item.productId}::${item.variant}`}
            className="flex items-center gap-3 py-3.5"
          >
            <div className="relative h-[52px] w-[52px] shrink-0">
              <ProductImage
                src={item.image}
                alt={item.name}
                name={item.name}
                sizes="52px"
                className="h-[52px] w-[52px]"
              />
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded border border-white bg-[#151513] px-1 text-[11px] font-semibold leading-none text-white tabular-nums"
              >
                ×{item.quantity}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="line-clamp-1 text-sm font-medium text-[#151513]">
                {item.name}
              </p>
              <p className="truncate text-xs text-[#55534C]">
                {item.variant || 'Standard'}
                <span className="sr-only"> (Quantity {item.quantity})</span>
              </p>
            </div>

            <p className="shrink-0 text-sm font-semibold text-[#151513] tabular-nums">
              {formatCurrency(lineTotal)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function OrderTotalsRows({
  subtotal,
  shippingFee,
  total,
}: {
  subtotal: number;
  shippingFee: number;
  total: number;
}) {
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-[#55534C]">Subtotal</dt>
        <dd className="font-medium text-[#151513] tabular-nums">
          {formatCurrency(subtotal)}
        </dd>
      </div>

      <div className="flex items-center justify-between gap-4">
        <dt className="text-[#55534C]">Shipping</dt>
        <dd
          className={cn(
            'font-medium tabular-nums',
            shippingFee === 0 ? 'text-[#15573B]' : 'text-[#151513]'
          )}
        >
          {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
        </dd>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#E6E3DB] pt-3">
        <dt className="text-sm font-semibold text-[#151513] sm:text-base">
          Total payable on delivery
        </dt>
        <dd className="text-lg font-semibold text-[#151513] tabular-nums">
          {formatCurrency(total)}
        </dd>
      </div>
    </dl>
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
  const [mobileSummaryOpen, setMobileSummaryOpen] = React.useState(false);
  const submitLockRef = React.useRef(false);
  const errorAlertRef = React.useRef<HTMLDivElement>(null);
  const mobileSummaryPanelId = React.useId();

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

  React.useEffect(() => {
    if (!serverError || !errorAlertRef.current) {
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    errorAlertRef.current.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [serverError]);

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
      className="mt-6 space-y-6"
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

      <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          aria-controls={mobileSummaryPanelId}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 bg-[#FAF9F6] px-4 py-3 text-left transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4332]"
        >
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#151513]">
            <ShoppingBag
              className="h-4 w-4 shrink-0 text-[#1B4332]"
              aria-hidden="true"
            />
            <span className="truncate tabular-nums">
              Order summary ({totalItems} {totalItems === 1 ? 'item' : 'items'} ·{' '}
              {formatCurrency(total)})
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-[#1B4332]">
            <span>{mobileSummaryOpen ? 'Hide' : 'Show'}</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-150',
                mobileSummaryOpen ? 'rotate-180' : undefined
              )}
              aria-hidden="true"
            />
          </span>
        </button>

        {mobileSummaryOpen ? (
          <div
            id={mobileSummaryPanelId}
            className="border-t border-[#E6E3DB] bg-white"
          >
            <OrderSummaryItems
              items={items}
              className="max-h-72 overflow-y-auto px-4"
            />
            <div className="border-t border-[#EFECE6] bg-[#FAF9F6] px-4 py-3.5">
              <OrderTotalsRows
                subtotal={subtotal}
                shippingFee={shippingFee}
                total={total}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section
            aria-labelledby="checkout-step-1"
            className="rounded-lg border border-[#E6E3DB] bg-white p-6"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#1B4332] text-xs font-semibold text-white"
              >
                1
              </span>
              <h2
                id="checkout-step-1"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Delivery address
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                type="text"
                autoComplete="name"
                placeholder="Recipient full name"
                inputHeight="responsive"
                required
                disabled={isBusy}
                error={errors.fullName?.message}
                {...register('fullName')}
              />

              <Input
                label="Phone Number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                hint="10 digits or +91 format for delivery updates."
                inputHeight="responsive"
                required
                disabled={isBusy}
                error={errors.phone?.message}
                {...register('phone')}
              />

              <Input
                label="Address Line"
                type="text"
                autoComplete="street-address"
                placeholder="Flat / House No., Building, Street, Area"
                containerClassName="sm:col-span-2"
                inputHeight="responsive"
                required
                disabled={isBusy}
                error={errors.addressLine?.message}
                {...register('addressLine')}
              />

              <Input
                label="City"
                type="text"
                autoComplete="address-level2"
                placeholder="Bengaluru"
                inputHeight="responsive"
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
                inputHeight="responsive"
                required
                disabled={isBusy}
                error={errors.state?.message}
                {...register('state')}
              />

              <Input
                label="Pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="560001"
                inputHeight="responsive"
                required
                disabled={isBusy}
                error={errors.pincode?.message}
                {...register('pincode')}
              />
            </div>
          </section>

          <section
            aria-labelledby="checkout-step-2"
            className="rounded-lg border border-[#E6E3DB] bg-white p-6"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#1B4332] text-xs font-semibold text-white"
              >
                2
              </span>
              <h2
                id="checkout-step-2"
                className="text-base font-semibold tracking-[-0.015em] text-[#151513]"
              >
                Payment method
              </h2>
            </div>

            <label
              htmlFor="payment-method-cod"
              className="mt-4 flex cursor-default items-start gap-3 rounded-md border-2 border-[#1B4332] bg-[#EAF3EE]/60 p-4"
            >
              <input
                id="payment-method-cod"
                name="paymentMethod"
                type="radio"
                value="COD"
                checked
                readOnly
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#1B4332] bg-[#1B4332] text-white"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Banknote
                    size={18}
                    className="shrink-0 text-[#1B4332]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[#151513]">
                    Cash on Delivery (COD)
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#55534C]">
                  Pay in cash when your order is delivered to your address. No
                  credit card, debit card, or UPI details are collected on this
                  site.
                </p>
              </div>
            </label>
          </section>
        </div>

        <aside
          aria-label="Order summary"
          className="lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white">
            <div className="hidden items-center justify-between border-b border-[#E6E3DB] bg-[#FAF9F6] px-6 py-4 lg:flex">
              <h2 className="text-base font-semibold tracking-[-0.015em] text-[#151513]">
                Order summary
              </h2>
              <span className="text-xs font-medium text-[#55534C] tabular-nums">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="hidden lg:block">
              <OrderSummaryItems
                items={items}
                className="max-h-80 overflow-y-auto px-6"
              />
            </div>

            <div className="bg-[#FAF9F6] p-6 lg:border-t lg:border-[#E6E3DB]">
              <OrderTotalsRows
                subtotal={subtotal}
                shippingFee={shippingFee}
                total={total}
              />

              {serverError ? (
                <div ref={errorAlertRef} className="mt-4">
                  <Alert variant="error" title="Unable to place order">
                    <div className="space-y-2">
                      <p>{serverError}</p>
                      <Link
                        href="/cart"
                        className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 transition-opacity duration-150 hover:opacity-80"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Return to cart</span>
                      </Link>
                    </div>
                  </Alert>
                </div>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isBusy}
                disabled={isBusy}
                className="mt-4 h-11 w-full bg-[#1B4332] px-4 text-sm font-medium text-white hover:bg-[#133124] active:bg-[#0D241A] sm:text-[15px]"
              >
                {isBusy ? 'Placing order...' : 'Place Cash on Delivery Order'}
              </Button>

              <p className="mt-3 text-center text-xs leading-relaxed text-[#55534C]">
                By placing this order, you agree to our{' '}
                <Link
                  href="/terms"
                  className="font-medium text-[#1B4332] underline-offset-2 transition-colors duration-150 hover:text-[#133124] hover:underline"
                >
                  Terms of Service
                </Link>{' '}
                and {RETURN_WINDOW_DAYS}-day return policy.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
