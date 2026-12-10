'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ProductsError({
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
    <div className="rounded-lg border border-border bg-surface p-8 text-center">
      <div
        className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
        aria-hidden="true"
      >
        <AlertCircle className="h-5 w-5" />
      </div>
      <h2 className="text-lg font-semibold text-foreground">
        Unable to load products
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-secondary">
        Something went wrong while fetching the product catalog. Please try
        again or return to the home page.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" variant="primary" size="md" onClick={handleTryAgain}>
          Try again
        </Button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
