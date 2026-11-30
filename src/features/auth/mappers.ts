import { DEFAULT_AUTH_REDIRECT } from './constants';
import type { User, UserDto } from './types';

/**
 * Validates a post-auth redirect target so only same-origin relative paths
 * starting with a single `/` are permitted.
 */
export function getSafeRedirectPath(
  nextParam: string | null | undefined,
  fallback: string = DEFAULT_AUTH_REDIRECT
): string {
  if (!nextParam) return fallback;

  const trimmed = nextParam.trim();
  if (
    !trimmed ||
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    /[\u0000-\u001F\u007F\\]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function mapAuthError(error: unknown): string {
  // 1. Check if it's a standard Error object
  if (error instanceof Error) {
    const msg = error.message.trim();
    if (!msg) return 'Something went wrong. Please try again.';

    const lower = msg.toLowerCase();

    // 2. Network & Connection errors
    if (
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('econnrefused')
    ) {
      return 'Unable to connect to the authentication service. Please try again.';
    }

    // 3. Backend Error Codes Mapping (from specification)
    if (msg.includes('INVALID_CREDENTIALS') || lower.includes('invalid credentials')) {
      return 'Invalid email or password. Please check your credentials and try again.';
    }
    if (msg.includes('EMAIL_NOT_VERIFIED') || lower.includes('email not verified')) {
      return 'Your account is not verified. Please enter the verification code (OTP) sent to your email.';
    }
    if (msg.includes('EMAIL_ALREADY_EXISTS') || lower.includes('email already exists') || msg.includes('EMAIL_TAKEN')) {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (msg.includes('INVALID_VERIFICATION_CODE') || msg.includes('VERIFICATION_CODE_EXPIRED')) {
      return 'The verification code is invalid or has expired. Please request a new code.';
    }
    if (msg.includes('RATE_LIMITED') || lower.includes('too many attempts')) {
      return 'Too many attempts. Please wait a moment before trying again.';
    }
    if (msg.includes('SESSION_EXPIRED')) {
      return 'Your session has expired. Please sign in again.';
    }

    // 4. Fallback to the exact error message if it's clean and direct
    return msg;
  }

  // 5. Global fallback for unknown errors
  return 'Something went wrong. Please try again.';
}

export function mapUserDtoToUser(dto: UserDto): User {
  const email = (dto.email ?? '').trim().toLowerCase();
  const rawName = dto.name ?? dto.fullName ?? '';
  const fallbackName = email ? email.split('@')[0] : 'Workspace User';

  return {
    id: dto.id ?? '',
    email,
    name: rawName.trim() || fallbackName,
    emailVerified: Boolean(dto.emailVerified ?? dto.email_verified ?? false),
    avatarUrl: (dto.avatarUrl ?? dto.avatar_url) || undefined,
    createdAt: dto.createdAt ?? dto.created_at ?? new Date().toISOString(),
  };
}
