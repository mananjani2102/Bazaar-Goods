import mongoose from 'mongoose';

export type AppErrorStatusCode = 400 | 401 | 403 | 404 | 409 | 500;

export interface AppErrorOptions {
  statusCode: AppErrorStatusCode;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Domain error carrying an HTTP status code, machine-readable code, and optional field errors.
 */
export class AppError extends Error {
  readonly statusCode: AppErrorStatusCode;
  readonly code: string;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = 'AppError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function BadRequestError(
  message = 'Invalid request.',
  fieldErrors?: Record<string, string[]>,
  code = 'BAD_REQUEST'
): AppError {
  return new AppError({
    statusCode: 400,
    code,
    message,
    fieldErrors,
  });
}

export function UnauthorizedError(
  message = 'Authentication required.',
  code = 'UNAUTHORIZED'
): AppError {
  return new AppError({
    statusCode: 401,
    code,
    message,
  });
}

export function ForbiddenError(
  message = 'You do not have permission to perform this action.',
  code = 'FORBIDDEN'
): AppError {
  return new AppError({
    statusCode: 403,
    code,
    message,
  });
}

export function NotFoundError(
  message = 'Resource not found.',
  code = 'NOT_FOUND'
): AppError {
  return new AppError({
    statusCode: 404,
    code,
    message,
  });
}

export function ConflictError(
  message = 'Conflict with current resource state.',
  fieldErrors?: Record<string, string[]>,
  code = 'CONFLICT'
): AppError {
  return new AppError({
    statusCode: 409,
    code,
    message,
    fieldErrors,
  });
}

/**
 * Validates that a string is a 24-character hex MongoDB ObjectId.
 */
export function isValidObjectId(id: string): boolean {
  if (typeof id !== 'string') {
    return false;
  }
  return /^[a-fA-F0-9]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
}
