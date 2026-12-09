import * as React from 'react';
import { PackageCheck, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

export type AuthShellMode = 'login' | 'register';

export interface AuthSplitShellProps {
  mode: AuthShellMode;
  callbackUrl: string;
  children: React.ReactNode;
}

const MODE_CONTEXT: Record<
  AuthShellMode,
  {
    heading: string;
    note: string;
  }
> = {
  login: {
    heading: 'Sign in to continue',
    note: 'Access your saved cart, Cash on Delivery order history, and delivery addresses.',
  },
  register: {
    heading: 'Create your account',
    note: 'Save your cart across devices, place Cash on Delivery orders, and track deliveries.',
  },
};

const ACCOUNT_FACTS = [
  {
    icon: ShoppingBag,
    text: 'Cart syncs across devices',
  },
  {
    icon: PackageCheck,
    text: 'Track Cash on Delivery orders and 7-day returns',
  },
  {
    icon: ShieldCheck,
    text: 'Zero card data stored',
  },
] as const;

function isCheckoutCallbackUrl(callbackUrl: string): boolean {
  return (
    callbackUrl === '/checkout' || callbackUrl.startsWith('/checkout?')
  );
}

/**
 * Shared 12-column asymmetric split shell for /login and /register.
 */
export function AuthSplitShell({
  mode,
  callbackUrl,
  children,
}: AuthSplitShellProps) {
  const { heading, note } = MODE_CONTEXT[mode];
  const showCheckoutCallout = isCheckoutCallbackUrl(callbackUrl);

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white shadow-[0_1px_2px_rgba(21,21,19,0.04)] lg:grid-cols-12">
      <aside
        aria-label="Bazaar Goods account details"
        className="flex flex-col justify-between border-b border-[#E6E3DB] bg-[#F3F1EC] p-5 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-10"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            BAZAAR GOODS ACCOUNT
          </p>
          <h2 className="mt-2 text-xl font-semibold leading-tight tracking-[-0.02em] text-[#151513] sm:text-2xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#55534C]">
            {note}
          </p>

          {showCheckoutCallout ? (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-md border border-[#C4DDD0] bg-[#EAF3EE] p-3.5 text-[13px] leading-5 text-[#15573B]"
            >
              <ShoppingBag
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <p>
                Your guest cart will sync automatically once you sign in, and
                you will return straight to checkout.
              </p>
            </div>
          ) : null}
        </div>

        <ul className="mt-6 hidden space-y-3 border-t border-[#E6E3DB] pt-6 sm:block lg:mt-10">
          {ACCOUNT_FACTS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-2.5 text-[13px] leading-5 text-[#55534C]"
            >
              <Icon
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                aria-hidden="true"
              />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </aside>

      <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">{children}</div>
    </div>
  );
}

/**
 * Loading placeholder matching the 12-column auth split shell.
 */
export function AuthSplitSkeleton() {
  return (
    <div
      aria-label="Loading authentication form"
      className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#E6E3DB] bg-white shadow-[0_1px_2px_rgba(21,21,19,0.04)] lg:grid-cols-12"
    >
      <div className="flex flex-col justify-between border-b border-[#E6E3DB] bg-[#F3F1EC] p-5 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-10">
        <div className="space-y-3">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-full max-w-xs" />
        </div>
        <div className="mt-8 hidden space-y-3 border-t border-[#E6E3DB] pt-6 sm:block">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-60" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>

      <div className="space-y-5 p-6 sm:p-8 lg:col-span-7 lg:p-10">
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-4 w-full" />
        <div className="space-y-4">
          <Skeleton className="h-11 w-full lg:h-10" />
          <Skeleton className="h-11 w-full lg:h-10" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}
