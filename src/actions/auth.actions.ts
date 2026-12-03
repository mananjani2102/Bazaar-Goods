'use server';

import bcrypt from 'bcryptjs';
import { AuthError as NextAuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { signIn, signOut } from '@/auth';
import { sanitizeCallbackUrl } from '@/lib/auth-helpers';
import { connectToDatabase } from '@/lib/mongodb';
import {
  formatZodFieldErrors,
  loginSchema,
  registerSchema,
} from '@/lib/validations/auth';
import { User } from '@/models/User';
import type { ActionResult } from '@/types';

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  return 'code' in error && (error as { code?: unknown }).code === 11000;
}

function isGoogleConfigured(): boolean {
  const clientId = process.env.AUTH_GOOGLE_ID?.trim();
  const clientSecret = process.env.AUTH_GOOGLE_SECRET?.trim();
  return Boolean(
    clientId &&
      clientSecret &&
      !clientId.startsWith('replace-with-') &&
      !clientSecret.startsWith('replace-with-')
  );
}

/**
 * Registers a new customer account with role hardcoded to USER.
 */
export async function registerAction(
  formData: FormData
): Promise<ActionResult> {
  const rawInput = {
    name: readFormString(formData, 'name'),
    email: readFormString(formData, 'email'),
    password: readFormString(formData, 'password'),
    confirmPassword: readFormString(formData, 'confirmPassword'),
  };

  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Please fix the highlighted fields.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();

    const existingUser = await User.findOne({ email: parsed.data.email })
      .select('_id')
      .lean();

    if (existingUser) {
      return {
        success: false,
        message: 'An account with this email already exists.',
        fieldErrors: {
          email: ['An account with this email already exists.'],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
      role: 'USER',
    });

    return {
      success: true,
      message: 'Account created. You can now sign in.',
    };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return {
        success: false,
        message: 'An account with this email already exists.',
        fieldErrors: {
          email: ['An account with this email already exists.'],
        },
      };
    }

    return {
      success: false,
      message: 'Unable to create your account right now. Please try again.',
    };
  }
}

/**
 * Authenticates a user with email and password credentials.
 */
export async function loginAction(
  formData: FormData
): Promise<ActionResult<{ callbackUrl: string }>> {
  const rawInput = {
    email: readFormString(formData, 'email'),
    password: readFormString(formData, 'password'),
  };

  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Please check your email and password.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  const safeCallbackUrl = sanitizeCallbackUrl(
    readFormString(formData, 'callbackUrl')
  );
  const shouldRedirect = readFormString(formData, 'redirectOnSuccess') === 'true';

  try {
    const signInResult = await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeCallbackUrl,
      redirect: false,
    });

    if (
      typeof signInResult === 'string' &&
      (signInResult.includes('/api/auth/callback') ||
        signInResult.includes('error='))
    ) {
      return {
        success: false,
        message: 'Unable to sign in right now. Please check server configuration.',
      };
    }
  } catch (error) {
    if (error instanceof NextAuthError) {
      if (
        error.type === 'CredentialsSignin' ||
        error.type === 'CallbackRouteError'
      ) {
        return {
          success: false,
          message: 'Invalid email or password.',
        };
      }

      return {
        success: false,
        message: 'Unable to sign in right now. Please try again.',
      };
    }

    return {
      success: false,
      message: 'Unable to sign in right now. Please try again.',
    };
  }

  if (shouldRedirect) {
    redirect(safeCallbackUrl);
  }

  return {
    success: true,
    message: 'Signed in successfully.',
    data: {
      callbackUrl: safeCallbackUrl,
    },
  };
}

/**
 * Initiates Google OAuth sign-in when configured.
 */
export async function googleSignInAction(
  callbackUrl = '/'
): Promise<void> {
  const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl);

  if (!isGoogleConfigured()) {
    const params = new URLSearchParams({
      error: 'GoogleNotConfigured',
      callbackUrl: safeCallbackUrl,
    });
    redirect(`/login?${params.toString()}`);
  }

  await signIn('google', { redirectTo: safeCallbackUrl });
}

/**
 * Signs out the active Auth.js session and redirects cleanly.
 */
export async function logoutAction(redirectTo = '/'): Promise<void> {
  const safeRedirect = sanitizeCallbackUrl(redirectTo);

  try {
    await signOut({ redirect: false });
  } catch {
    // Redirect proceeds after attempting to clear session cookies.
  }

  redirect(safeRedirect);
}
