import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { Skeleton } from '@/components/ui/Skeleton';
import { sanitizeCallbackUrl } from '@/lib/auth-helpers';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a Bazaar Goods customer account.',
  robots: { index: false, follow: false },
};

type SearchParamsPromise = Promise<
  Record<string, string | string[] | undefined>
>;

function getFirstParam(
  value: string | string[] | undefined
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(getFirstParam(params.callbackUrl));

  return <RegisterForm callbackUrl={callbackUrl} />;
}

function RegisterFormSkeleton() {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-background p-6">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<RegisterFormSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
