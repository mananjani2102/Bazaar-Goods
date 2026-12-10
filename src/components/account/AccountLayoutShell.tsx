'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { AccountSidebar } from '@/components/account/AccountSidebar';
import { Skeleton } from '@/components/ui/Skeleton';

function isCheckoutPath(pathname: string | null): boolean {
  if (!pathname) {
    return false;
  }
  return pathname === '/checkout' || pathname.startsWith('/checkout/');
}

export function AccountLayoutShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  if (isCheckoutPath(pathname)) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start lg:px-8">
      <AccountSidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

export function AccountSidebarSkeleton() {
  const pathname = usePathname();

  if (isCheckoutPath(pathname)) {
    return null;
  }

  return (
    <div className="w-full shrink-0 md:w-56">
      <div className="space-y-2 rounded-lg border border-border bg-background p-3 shadow-[var(--shadow-card)]">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
