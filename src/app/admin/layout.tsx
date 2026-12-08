import { Suspense } from 'react';
import { headers } from 'next/headers';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AccessDenied } from '@/components/auth/AccessDenied';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageAdmin, sanitizeCallbackUrl } from '@/lib/auth-helpers';

async function resolveAdminCallbackPath(): Promise<string> {
  const headerStore = await headers();
  const raw = headerStore.get('x-pathname');
  if (raw) {
    const cleaned = raw.trim();
    if (cleaned.startsWith('/admin') && !cleaned.includes('[')) {
      return sanitizeCallbackUrl(cleaned);
    }
  }
  return '/admin';
}

async function AdminGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const callbackPath = await resolveAdminCallbackPath();
  const result = await requirePageAdmin(callbackPath);

  if (!result.authorized) {
    return <AccessDenied userEmail={result.user.email} />;
  }

  return (
    <div className="admin-theme flex min-h-screen flex-col bg-canvas text-[14px] text-foreground">
      <AdminHeader user={result.user} />
      <div className="flex flex-1 flex-col md:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function AdminAuthLoadingSkeleton() {
  return (
    <div className="admin-theme flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-3 rounded-lg border border-border bg-background p-6 shadow-[var(--shadow-card)]">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminAuthLoadingSkeleton />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
