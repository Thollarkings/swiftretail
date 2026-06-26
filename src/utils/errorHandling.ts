// Lightweight error-handling helpers for SwiftRetail.
// Goals: consistent user-facing messages, optional retry with backoff,
// and a single place that decides how an error is surfaced to the user.
// User notifications are routed through the toast system (no raw DOM).

import { toast } from '../store/toastStore';

export type ErrorCategory =
  | 'database'
  | 'network'
  | 'validation'
  | 'permission'
  | 'system'
  | 'unknown';

export interface AppError {
  code: string;
  /** Technical message for logs/debugging. */
  message: string;
  /** Friendly message shown to the user. */
  userMessage: string;
  category: ErrorCategory;
  retryable: boolean;
  timestamp: Date;
  originalError?: unknown;
}

const RETRYABLE_CODES = new Set(['NETWORK_ERROR', 'DATABASE_DATA', 'TEMPORARY_ERROR']);

function classify(error: unknown, category: ErrorCategory): { code: string; userMessage: string } {
  // Dexie / IndexedDB style errors expose a `name` field.
  const name =
    error && typeof error === 'object' && 'name' in error
      ? String((error as { name: unknown }).name)
      : '';

  if (name === 'ConstraintError') {
    return {
      code: 'DATABASE_CONSTRAINT',
      userMessage: 'This record already exists or contains invalid data.',
    };
  }
  if (name === 'QuotaExceededError') {
    return {
      code: 'STORAGE_FULL',
      userMessage: 'Local storage is full. Please export and clear old data.',
    };
  }
  if (name === 'DataError' || name === 'DataCloneError') {
    return {
      code: 'DATABASE_DATA',
      userMessage: 'Unable to read or save data. Please try again.',
    };
  }

  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return {
      code: 'NETWORK_ERROR',
      userMessage: 'A connection problem occurred. Please try again.',
    };
  }

  if (error instanceof DOMException && error.name === 'SecurityError') {
    return {
      code: 'PERMISSION_ERROR',
      userMessage: 'You do not have permission to perform this action.',
    };
  }

  switch (category) {
    case 'database':
      return { code: 'DATABASE_ERROR', userMessage: 'A data error occurred. Please try again.' };
    case 'network':
      return { code: 'NETWORK_ERROR', userMessage: 'A connection problem occurred. Please try again.' };
    case 'validation':
      return { code: 'VALIDATION_ERROR', userMessage: 'Please check the entered values and try again.' };
    case 'permission':
      return { code: 'PERMISSION_ERROR', userMessage: 'You do not have permission to perform this action.' };
    default:
      return { code: 'UNKNOWN_ERROR', userMessage: 'An unexpected error occurred. Please try again.' };
  }
}

export function normalizeError(error: unknown, category: ErrorCategory = 'unknown'): AppError {
  const { code, userMessage } = classify(error, category);
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unknown error';

  return {
    code,
    message,
    userMessage,
    category,
    retryable: RETRYABLE_CODES.has(code),
    timestamp: new Date(),
    originalError: error,
  };
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface SafeOptions {
  /** Human-readable name of the operation, used in logs. */
  context: string;
  category?: ErrorCategory;
  /** Show a toast to the user when the operation fails. Default: true. */
  notify?: boolean;
  /** Number of attempts (1 = no retry). Default: 1. */
  retries?: number;
}

export interface SafeResult<T> {
  success: boolean;
  data?: T;
  error?: AppError;
}

/**
 * Run an async operation safely. Never throws — returns a result object.
 * Optionally retries retryable errors with exponential backoff.
 */
export async function safeExecute<T>(
  operation: () => Promise<T>,
  options: SafeOptions
): Promise<SafeResult<T>> {
  const { context, category = 'unknown', notify = true, retries = 1 } = options;
  let lastError: AppError | undefined;

  for (let attempt = 0; attempt < Math.max(1, retries); attempt++) {
    try {
      const data = await operation();
      return { success: true, data };
    } catch (err) {
      lastError = normalizeError(err, category);
      // eslint-disable-next-line no-console
      console.error(`[${context}] attempt ${attempt + 1} failed:`, lastError.message, err);

      const isLastAttempt = attempt === Math.max(1, retries) - 1;
      if (isLastAttempt || !lastError.retryable) break;

      await delay(150 * 2 ** attempt);
    }
  }

  if (notify && lastError) {
    toast.error(lastError.userMessage);
  }
  return { success: false, error: lastError };
}
