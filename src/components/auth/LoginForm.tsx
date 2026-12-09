'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { googleSignInAction, loginAction } from '@/actions/auth.actions';
import { emitAuthLogin } from '@/components/auth/AuthSessionProvider';
import { GoogleSignInSection } from '@/components/auth/GoogleSignInSection';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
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
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const [isGooglePending, startGoogleTransition] = React.useTransition();
  const submitLockRef = React.useRef(false);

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

  const isBusy = isSubmitting || isRedirecting || isGooglePending;

  async function onSubmit(values: LoginInput) {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setServerError(undefined);

    try {
      const formData = new FormData();
      formData.set('email', values.email);
      formData.set('password', values.password);
      formData.set('callbackUrl', callbackUrl);
      formData.set('redirectOnSuccess', 'false');

      const result = await loginAction(formData);

      if (!result.success) {
        submitLockRef.current = false;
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

      setIsRedirecting(true);
      emitAuthLogin();
      router.replace(result.data?.callbackUrl ?? callbackUrl);
      router.refresh();
    } catch {
      submitLockRef.current = false;
      setServerError('Unable to sign in right now. Please try again.');
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current) {
      return;
    }
    void handleSubmit(onSubmit)(event);
  }

  function handleGoogleSignIn() {
    if (isBusy) {
      return;
    }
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
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#151513] sm:text-2xl">
          Log in
        </h1>
        <p className="mt-1.5 text-sm text-[#55534C]">
          New to Bazaar Goods?{' '}
          <Link
            href={registerHref}
            className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            Create an account
          </Link>
        </p>
      </div>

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

      <GoogleSignInSection
        isPending={isGooglePending}
        disabled={isBusy}
        onClick={handleGoogleSignIn}
      />

      <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          inputHeight="responsive"
          required
          disabled={isBusy}
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          label="Password"
          toggleTargetLabel="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          inputHeight="responsive"
          required
          disabled={isBusy}
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSubmitting || isRedirecting}
          disabled={isBusy}
          className="w-full"
        >
          {isSubmitting || isRedirecting ? 'Signing in...' : 'Log in'}
        </Button>
      </form>
    </div>
  );
}
