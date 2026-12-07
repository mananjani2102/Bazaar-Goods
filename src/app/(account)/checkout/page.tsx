import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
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

function CheckoutPageSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading checkout">
      <div className="space-y-2 border-b border-border pb-4">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-96 w-full" />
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
      <div className="space-y-6">
        <div className="space-y-1 border-b border-border pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Checkout
          </h1>
          <p className="text-sm text-secondary">
            Review your items and confirm your Cash on Delivery shipping
            details.
          </p>
        </div>

        {cart.warnings.length > 0 ? (
          <Alert variant="warning" title="Cart updated">
            <ul className="list-disc space-y-1 pl-4">
              {cart.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </Alert>
        ) : null}

        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your cart is empty"
          description="Add active products to your cart before proceeding to checkout."
          action={
            <Link
              href="/products"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
            >
              <span>Browse Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Checkout
        </h1>
        <p className="text-sm text-secondary">
          Enter your shipping address and review your Cash on Delivery order.
        </p>
      </div>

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
