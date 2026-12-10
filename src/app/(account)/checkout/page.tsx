import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';
import { CheckoutForm } from '@/components/orders/CheckoutForm';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';
import { getUserCart } from '@/lib/services/cart.service';

export const metadata: Metadata = {
  title: 'Checkout',
  description:
    'Enter your shipping address and place your Cash on Delivery order.',
  robots: { index: false, follow: false },
};

function CheckoutHeader() {
  return (
    <header className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
          SECURE CHECKOUT
        </p>
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#151513] sm:text-[30px]">
          Complete your order
        </h1>
        <p className="text-sm text-[#55534C]">
          Prices and stock are verified against our catalog when you place the
          order.
        </p>
      </div>

      <Link
        href="/cart"
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 self-start rounded-md text-sm font-medium text-[#55534C] underline-offset-4 transition-colors duration-150 hover:text-[#151513] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:min-h-9 sm:self-auto"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Return to cart</span>
      </Link>
    </header>
  );
}

function CheckoutPageSkeleton() {
  return (
    <div aria-label="Loading checkout">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E6E3DB] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-8 w-56 sm:h-9" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>

      <div className="mt-6 lg:hidden">
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-lg border border-[#E6E3DB] bg-white p-6">
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-6 rounded" />
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full sm:col-span-2" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E3DB] bg-white p-6">
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-6 rounded" />
              <Skeleton className="h-5 w-36" />
            </div>
            <Skeleton className="mt-4 h-24 w-full rounded-md" />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E6E3DB] bg-white lg:col-span-5">
          <div className="hidden items-center justify-between border-b border-[#E6E3DB] bg-[#FAF9F6] px-6 py-4 lg:flex">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="hidden divide-y divide-[#EFECE6] px-6 lg:block">
            <div className="flex items-center gap-3 py-3.5">
              <Skeleton className="h-[52px] w-[52px] shrink-0 rounded-md" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
          <div className="space-y-3 bg-[#FAF9F6] p-6 lg:border-t lg:border-[#E6E3DB]">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-6 w-full border-t border-[#EFECE6] pt-3" />
            <Skeleton className="mt-4 h-11 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function CheckoutContent() {
  const user = await requirePageUser('/checkout');
  const cart = await getUserCart(user.id);

  if (cart.items.length === 0) {
    return (
      <div>
        <CheckoutHeader />

        {cart.warnings.length > 0 ? (
          <Alert variant="warning" title="Cart updated" className="mt-6">
            <ul className="list-disc space-y-1 pl-4">
              {cart.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </Alert>
        ) : null}

        <div className="mt-8">
          <EmptyState
            surface="white"
            iconSurface="subtle"
            className="py-14 sm:py-16"
            icon={<ShoppingBag className="h-5 w-5" />}
            title="Your cart is empty"
            description="Add active products to your cart before proceeding to Cash on Delivery checkout."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1B4332] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
                >
                  <span>Browse products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/cart"
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-[#E6E3DB] bg-white px-5 text-sm font-medium text-[#151513] transition-colors duration-150 hover:border-[#CFCBC0] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Return to cart</span>
                </Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <CheckoutHeader />

      <CheckoutForm
        items={cart.items}
        subtotal={cart.subtotal}
        shippingFee={cart.shippingFee}
        total={cart.total}
        warnings={cart.warnings}
        defaultFullName={user.name}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutPageSkeleton />}>
      <CheckoutContent />
    </Suspense>
  );
}
