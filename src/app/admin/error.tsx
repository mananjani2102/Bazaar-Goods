'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminError({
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
    <div className="rounded-lg border border-border bg-background p-6 text-center">
      <div
        className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
        aria-hidden="true"
      >
        <AlertCircle className="h-5 w-5" />
      </div>
      <h2 className="text-base font-semibold text-foreground">
        Unable to load admin view
      </h2>
      <p className="mx-auto mt-1 max-w-md text-xs text-secondary">
        Something went wrong while loading this admin section. Retry the
        request or return to the store.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <Button type="button" variant="primary" size="sm" onClick={handleTryAgain}>
          Try again
        </Button>
        <Link
          href="/admin"
          className="inline-flex h-8 items-center rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Admin Home
        </Link>
        <Link
          href="/"
          className="inline-flex h-8 items-center rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Storefront
        </Link>
      </div>
    </div>
  );
}
