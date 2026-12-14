'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AccountError({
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
    <div className="px-4">
      <div className="mx-auto my-12 max-w-md rounded-lg border border-[#E6E3DB] bg-white p-6 text-center shadow-[var(--shadow-card)]">
        <div
          className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-[#EED8A8] bg-[#FDF6E8] text-[#8A5209]"
          aria-hidden="true"
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-[#151513]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#55534C]">
          We could not load your account details right now. Please try again or
          return to the catalog.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleTryAgain}
            className="h-11 sm:h-10"
          >
            Try again
          </Button>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
          >
            Return to Products
          </Link>
        </div>
      </div>
    </div>
  );
}
