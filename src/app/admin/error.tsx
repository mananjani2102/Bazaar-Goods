'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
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
    <div className="px-4">
      <div className="mx-auto my-12 max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-[var(--shadow-card)]">
        <div
          className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-[#EED8A8] bg-[#FDF6E8] text-[#8A5209]"
          aria-hidden="true"
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          We could not load this admin view right now. Please try again or
          return to the dashboard.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleTryAgain}
            className="h-10 sm:h-9"
          >
            Try again
          </Button>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:h-9"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
