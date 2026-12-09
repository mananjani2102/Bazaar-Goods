import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AuthSplitSkeleton } from '@/components/auth/AuthSplitShell';
import { Footer } from '@/components/store/Footer';
import { Navbar } from '@/components/store/Navbar';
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

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      <Navbar />
      <main className="flex-1 bg-[#FAF9F6]">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <Suspense fallback={<AuthSplitSkeleton />}>
            <GuestOnlyGuard>{children}</GuestOnlyGuard>
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
