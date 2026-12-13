import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export interface AccessDeniedProps {
  userEmail?: string;
}

export function AccessDenied({ userEmail }: AccessDeniedProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-lg border border-[#E6E3DB] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#F0C4C6] bg-[#FCEEEE] text-[#9B2226]"
          aria-hidden="true"
        >
          <ShieldAlert className="h-6 w-6" />
        </div>

        <p className="font-mono text-xs uppercase tracking-widest text-[#9B2226]">
          403 Forbidden
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#151513] sm:text-2xl">
          Access restricted
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#55534C]">
          This area is limited to Bazaar Goods administrators.
        </p>
        {userEmail ? (
          <p className="mt-2 text-xs text-[#78756C]">
            Signed in as {userEmail}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1B4332] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#133124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Storefront</span>
          </Link>
          <Link
            href="/account"
            className="inline-flex h-11 items-center justify-center rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-medium text-[#151513] transition-colors duration-150 hover:bg-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] sm:h-10"
          >
            View My Account
          </Link>
        </div>
      </div>
    </div>
  );
}
