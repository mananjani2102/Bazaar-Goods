'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { googleSignInAction, registerAction } from '@/actions/auth.actions';
import { GoogleSignInSection } from '@/components/auth/GoogleSignInSection';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { type RegisterInput, registerSchema } from '@/lib/validations/auth';

export interface RegisterFormProps {
  callbackUrl: string;
}

export function RegisterForm({ callbackUrl }: RegisterFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const [isGooglePending, startGoogleTransition] = React.useTransition();
  const submitLockRef = React.useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const isBusy = isSubmitting || isRedirecting || isGooglePending;

  async function onSubmit(values: RegisterInput) {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setServerError(undefined);

    try {
      const formData = new FormData();
      formData.set('name', values.name);
      formData.set('email', values.email);
      formData.set('password', values.password);
      formData.set('confirmPassword', values.confirmPassword);

      const result = await registerAction(formData);

      if (!result.success) {
        submitLockRef.current = false;
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (
              (field === 'name' ||
                field === 'email' ||
                field === 'password' ||
                field === 'confirmPassword') &&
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
      const params = new URLSearchParams({ registered: '1' });
      if (callbackUrl !== '/') {
        params.set('callbackUrl', callbackUrl);
      }
      router.push(`/login?${params.toString()}`);
    } catch {
      submitLockRef.current = false;
      setServerError(
        'Unable to create your account right now. Please try again.'
      );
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

  const loginHref =
    callbackUrl !== '/'
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : '/login';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-[#151513] sm:text-2xl">
          Register
        </h1>
        <p className="mt-1.5 text-sm text-[#55534C]">
          Already have an account?{' '}
          <Link
            href={loginHref}
            className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            Log in
          </Link>
        </p>
      </div>

      {serverError ? (
        <Alert variant="error" title="Registration failed">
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
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          inputHeight="responsive"
          required
          disabled={isBusy}
          error={errors.name?.message}
          {...register('name')}
        />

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Use 8 to 72 characters."
          inputHeight="responsive"
          required
          disabled={isBusy}
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordInput
          label="Confirm password"
          toggleTargetLabel="confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          inputHeight="responsive"
          required
          disabled={isBusy}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <p className="text-xs leading-5 text-[#55534C]">
          By creating an account, you agree to our{' '}
          <Link
            href="/terms"
            className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy"
            className="font-medium text-[#1B4332] underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSubmitting || isRedirecting}
          disabled={isBusy}
          className="w-full"
        >
          {isSubmitting || isRedirecting
            ? 'Creating account...'
            : 'Create account'}
        </Button>
      </form>
    </div>
  );
}
