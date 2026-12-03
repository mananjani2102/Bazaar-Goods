import mongoose from 'mongoose';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';
import type { UserRole } from '@/types';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
}

export class AuthError extends Error {
  readonly status: 401 | 403;

  constructor(status: 401 | 403, message?: string) {
    super(
      message ??
        (status === 401
          ? 'Authentication required.'
          : 'You do not have permission to perform this action.')
    );
    this.name = 'AuthError';
    this.status = status;
  }
}

export function isAuthError(error: unknown): error is AuthError {
  return error instanceof AuthError;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;

/**
 * Allows only safe relative internal callback paths to prevent open redirects.
 */
export function sanitizeCallbackUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') {
    return '/';
  }

  const trimmed = raw.trim();
  if (
    !trimmed ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    CONTROL_CHAR_REGEX.test(trimmed)
  ) {
    return '/';
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (
      parsed.origin !== 'http://localhost' ||
      !parsed.pathname.startsWith('/') ||
      parsed.pathname.startsWith('//')
    ) {
      return '/';
    }

    if (parsed.pathname === '/login' || parsed.pathname === '/register') {
      return '/';
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/';
  }
}

function isValidRole(role: unknown): role is UserRole {
  return role === 'USER' || role === 'ADMIN';
}

/**
 * Reads the authenticated user from the server session without throwing.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  await connection();
  const session = await auth();
  const user = session?.user;

  if (
    !user ||
    typeof user.id !== 'string' ||
    !mongoose.Types.ObjectId.isValid(user.id) ||
    typeof user.email !== 'string' ||
    !isValidRole(user.role)
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name?.trim() || user.email,
    email: user.email,
    image: user.image ?? null,
    role: user.role,
  };
}

async function loadVerifiedUser(userId: string): Promise<SessionUser | null> {
  await connectToDatabase();

  const dbUser = await User.findById(userId)
    .select('_id name email image role')
    .lean();

  if (!dbUser || !isValidRole(dbUser.role)) {
    return null;
  }

  return {
    id: dbUser._id.toString(),
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image ?? null,
    role: dbUser.role,
  };
}

/**
 * Returns the verified user from MongoDB for the active session, or null if absent.
 */
export async function getVerifiedSessionUser(): Promise<SessionUser | null> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return null;
  }

  return loadVerifiedUser(sessionUser.id);
}

/**
 * Authorizes an authenticated user for Server Actions and Route Handlers.
 * Always verifies the user against MongoDB so stale sessions cannot bypass checks.
 */
export async function requireUser(): Promise<SessionUser> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    throw new AuthError(401);
  }

  const verifiedUser = await loadVerifiedUser(sessionUser.id);
  if (!verifiedUser) {
    throw new AuthError(401);
  }

  return verifiedUser;
}

/**
 * Authorizes an ADMIN user for Server Actions and Route Handlers.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== 'ADMIN') {
    throw new AuthError(403);
  }

  return user;
}

/**
 * Protects Server Component pages and layouts by redirecting guests to /login.
 */
export async function requirePageUser(
  callbackPath: string
): Promise<SessionUser> {
  const safePath = sanitizeCallbackUrl(callbackPath);
  const loginUrl = `/login?callbackUrl=${encodeURIComponent(safePath)}`;

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect(loginUrl);
  }

  const verifiedUser = await loadVerifiedUser(sessionUser.id);
  if (!verifiedUser) {
    redirect(loginUrl);
  }

  return verifiedUser;
}

export type PageAdminResult =
  | { authorized: true; user: SessionUser }
  | { authorized: false; user: SessionUser };

/**
 * Protects /admin Server Component layouts.
 * Guests redirect to /login; non-admin signed-in users receive authorized: false.
 */
export async function requirePageAdmin(
  callbackPath: string
): Promise<PageAdminResult> {
  const user = await requirePageUser(callbackPath);
  if (user.role !== 'ADMIN') {
    return { authorized: false, user };
  }

  return { authorized: true, user };
}
