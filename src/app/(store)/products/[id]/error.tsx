'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ProductDetailError({
  reset,
  retry,
}: {
  error: unknown;
  reset: () => void;
  retry?: () => void;
}) {
  function handleTryAgain() {
    if (typeof retry === 'function') {
      retry();
      return;
    }
    reset();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-[#E6E3DB] bg-white p-8 text-center">
        <div
          className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]"
          aria-hidden="true"
        >
          <AlertCircle className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold text-[#151513]">
          Unable to load product details
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#55534C]">
          Something went wrong while fetching this product. Please try again or
          browse all products.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleTryAgain}
          >
            Try again
          </Button>
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC]"
          >
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
