import { Suspense } from 'react';
import { headers } from 'next/headers';
import {
  AccountLayoutShell,
  AccountSidebarSkeleton,
} from '@/components/account/AccountLayoutShell';
import { Footer } from '@/components/store/Footer';
import { Navbar } from '@/components/store/Navbar';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser, sanitizeCallbackUrl } from '@/lib/auth-helpers';

async function resolveAccountCallbackPath(): Promise<string> {
  const headerStore = await headers();
  const candidates = [
    headerStore.get('x-pathname'),
    headerStore.get('next-url'),
    headerStore.get('x-matched-path'),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const cleaned = raw.trim();
    if (
      cleaned.startsWith('/') &&
      !cleaned.startsWith('/_not-found') &&
      !cleaned.includes('[')
    ) {
      return sanitizeCallbackUrl(cleaned);
    }
  }

  return '/account';
}

async function AccountGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const callbackPath = await resolveAccountCallbackPath();
  await requirePageUser(callbackPath);

  return <AccountLayoutShell>{children}</AccountLayoutShell>;
}

function AccountShellSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start lg:px-8">
      <Suspense fallback={null}>
        <AccountSidebarSkeleton />
      </Suspense>
      <main className="min-w-0 flex-1 space-y-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-44 w-full" />
      </main>
    </div>
  );
}

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      <Navbar />
      <Suspense fallback={<AccountShellSkeleton />}>
        <AccountGuard>{children}</AccountGuard>
      </Suspense>
      <Footer />
    </div>
  );
}
