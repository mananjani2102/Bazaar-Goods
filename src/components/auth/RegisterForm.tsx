'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { googleSignInAction, registerAction } from '@/actions/auth.actions';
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
import { type RegisterInput, registerSchema } from '@/lib/validations/auth';

export interface RegisterFormProps {
  callbackUrl: string;
}

export function RegisterForm({ callbackUrl }: RegisterFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isGooglePending, startGoogleTransition] = React.useTransition();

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

  const isBusy = isSubmitting || isGooglePending;

  async function onSubmit(values: RegisterInput) {
    setServerError(undefined);

    const formData = new FormData();
    formData.set('name', values.name);
    formData.set('email', values.email);
    formData.set('password', values.password);
    formData.set('confirmPassword', values.confirmPassword);

    const result = await registerAction(formData);

    if (!result.success) {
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

    const params = new URLSearchParams({ registered: '1' });
    if (callbackUrl !== '/') {
      params.set('callbackUrl', callbackUrl);
    }
    router.push(`/login?${params.toString()}`);
  }

  function handleGoogleSignIn() {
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
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>
          Register to save your cart, place Cash on Delivery orders, and track
          deliveries.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {serverError ? (
          <Alert variant="error" title="Registration failed">
            {serverError}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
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
            required
            disabled={isBusy}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use 8 to 72 characters."
            required
            disabled={isBusy}
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            required
            disabled={isBusy}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <p className="text-xs leading-5 text-secondary">
            By creating an account, you agree to our{' '}
            <Link href="/terms" className="font-medium text-accent hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="font-medium text-accent hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSubmitting}
            disabled={isBusy}
            className="w-full"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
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
          Already have an account?{' '}
          <Link
            href={loginHref}
            className="font-medium text-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
