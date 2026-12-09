import { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  AuthSplitShell,
  AuthSplitSkeleton,
} from '@/components/auth/AuthSplitShell';
import { RegisterForm } from '@/components/auth/RegisterForm';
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

  return (
    <AuthSplitShell mode="register" callbackUrl={callbackUrl}>
      <RegisterForm callbackUrl={callbackUrl} />
    </AuthSplitShell>
  );
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<AuthSplitSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}
