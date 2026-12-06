import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';
import { Skeleton } from '@/components/ui/Skeleton';
import { sanitizeCallbackUrl } from '@/lib/auth-helpers';

export const metadata: Metadata = {
  title: 'Login',
  description: 'Sign in to your Bazaar Goods account.',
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

function mapAuthErrorMessage(code: string | undefined): string | undefined {
  switch (code) {
    case 'GoogleNotConfigured':
      return 'Google sign-in is not configured yet. Please sign in with email and password.';
    case 'CredentialsSignin':
      return 'Invalid email or password.';
    case 'OAuthAccountNotLinked':
    case 'AccountNotLinked':
      return 'This email is already linked to another sign-in method.';
    case 'AccessDenied':
      return 'Sign in was cancelled or denied.';
    case 'Configuration':
      return 'Authentication is currently unavailable. Please try again later.';
    default:
      return code ? 'Unable to sign in. Please try again.' : undefined;
  }
}

async function LoginContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(getFirstParam(params.callbackUrl));
  const registered = getFirstParam(params.registered) === '1';
  const initialError = mapAuthErrorMessage(getFirstParam(params.error));

  return (
    <LoginForm
      key={initialError ?? 'none'}
      callbackUrl={callbackUrl}
      registered={registered}
      initialError={initialError}
    />
  );
}

function LoginFormSkeleton() {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-background p-6">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense fallback={<LoginFormSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
