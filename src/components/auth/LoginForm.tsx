'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { googleSignInAction, loginAction } from '@/actions/auth.actions';
import { emitAuthLogin } from '@/components/auth/AuthSessionProvider';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { type LoginInput, loginSchema } from '@/lib/validations/auth';

export interface LoginFormProps {
  callbackUrl: string;
  registered?: boolean;
  initialError?: string;
}

export function LoginForm({
  callbackUrl,
  registered = false,
  initialError,
}: LoginFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | undefined>(
    initialError
  );
  const [isGooglePending, startGoogleTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const isBusy = isSubmitting || isGooglePending;

  async function onSubmit(values: LoginInput) {
    setServerError(undefined);

    const formData = new FormData();
    formData.set('email', values.email);
    formData.set('password', values.password);
    formData.set('callbackUrl', callbackUrl);
    formData.set('redirectOnSuccess', 'false');

    const result = await loginAction(formData);

    if (!result.success) {
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (
            (field === 'email' || field === 'password') &&
            messages.length > 0
          ) {
            setError(field, { message: messages[0] });
          }
        }
      }
      setServerError(result.message);
      return;
    }

    emitAuthLogin();
    router.replace(result.data?.callbackUrl ?? callbackUrl);
    router.refresh();
  }

  function handleGoogleSignIn() {
    setServerError(undefined);
    startGoogleTransition(async () => {
      await googleSignInAction(callbackUrl);
    });
  }

  const registerHref =
    callbackUrl !== '/'
      ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : '/register';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>
          Enter your email and password to access your orders, wishlist, and
          checkout.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {registered ? (
          <Alert variant="success" title="Account created">
            Sign in with your email and password to continue.
          </Alert>
        ) : null}

        {serverError ? (
          <Alert variant="error" title="Sign in failed">
            {serverError}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            disabled={isBusy}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            disabled={isBusy}
            error={errors.password?.message}
            {...register('password')}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSubmitting}
            disabled={isBusy}
            className="w-full"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border" />
          <span className="px-3 text-xs font-medium uppercase tracking-wider text-secondary">
            Or
          </span>
          <div className="flex-grow border-t border-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          loading={isGooglePending}
          disabled={isBusy}
          onClick={handleGoogleSignIn}
          className="w-full"
        >
          {isGooglePending ? 'Redirecting to Google...' : 'Continue with Google'}
        </Button>

        <p className="pt-1 text-center text-sm text-secondary">
          New to Bazaar Goods?{' '}
          <Link
            href={registerHref}
            className="font-medium text-accent hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
