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
  if (!(error instanceof Error)) {
    return 'Something went wrong. Please try again.';
  }

  const msg = error.message.trim();
  if (!msg) return 'Something went wrong. Please try again.';

  const lower = msg.toLowerCase();
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('econnrefused')
  ) {
    return 'Unable to connect to the authentication service. Please try again.';
  }
  if (msg === 'EMAIL_NOT_VERIFIED') {
    return 'Your account is not verified. Please enter the verification code (OTP) sent to your email.';
  }

  return msg;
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
