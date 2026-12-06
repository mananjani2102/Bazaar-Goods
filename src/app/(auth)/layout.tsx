import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Footer } from '@/components/store/Footer';
import { Navbar } from '@/components/store/Navbar';
import { Skeleton } from '@/components/ui/Skeleton';
import { getVerifiedSessionUser } from '@/lib/auth-helpers';

async function GuestOnlyGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getVerifiedSessionUser();
  if (user) {
    redirect('/');
  }

  return <>{children}</>;
}

function AuthPageSkeleton() {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-background p-6">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-4 w-64" />
      <div className="space-y-3 pt-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-surface px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <Suspense fallback={<AuthPageSkeleton />}>
            <GuestOnlyGuard>{children}</GuestOnlyGuard>
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
