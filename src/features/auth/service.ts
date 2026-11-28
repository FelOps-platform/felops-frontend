import { OTP_EXPIRY_MS } from './constants';
import { mapUserDtoToUser } from './mappers';
import type {
  ConfirmPasswordResetRequest,
  ConfirmPasswordResetResponse,
  RefreshTokenResponse,
  RequestPasswordResetRequest,
  RequestPasswordResetResponse,
  ResendVerificationRequest,
  ResendVerificationResponse,
  SignInRequest,
  SignInResponse,
  SignUpRequest,
  SignUpResponse,
  UserDto,
  VerifyEmailRequest,
  VerifyEmailResponse,
  VerifyPasswordResetRequest,
  VerifyPasswordResetResponse,
} from './types';

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}

interface SessionData {
  accessToken?: string;
  user?: UserDto;
}

export async function signIn(input: SignInRequest): Promise<SignInResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/sign-in`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
    }),
  });

  const payload = (await res
    .json()
    .catch(() => null)) as ApiResponse<SessionData> | null;

  if (!res.ok) {
    if (res.status === 401) throw new Error('Invalid email or password');
    if (res.status === 403) {
      throw new Error('Please verify your email address before signing in.');
    }
    if (res.status === 429) {
      throw new Error(
        'Too many attempts. Please wait a moment before trying again.',
      );
    }
    console.error('[auth/signIn] Unexpected response:', res.status, payload);
    throw new Error('Unable to sign in right now. Please try again.');
  }

  const accessToken = payload?.data?.accessToken;
  const userDto = payload?.data?.user;

  if (!accessToken || !userDto) {
    console.error('[auth/signIn] Malformed success payload:', payload);
    throw new Error('Unable to sign in right now. Please try again.');
  }

  return {
    accessToken,
    user: mapUserDtoToUser(userDto),
  };
}

export async function signUp(input: SignUpRequest): Promise<SignUpResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/sign-up`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      password: input.password,
    }),
  });

  const payload = (await res.json().catch(() => null)) as ApiResponse<{
    expiresAt?: string;
    resendAvailableAt?: string;
  }> | null;

  if (!res.ok) {
    const code = payload?.error?.code;
    if (res.status === 409 || code === 'EMAIL_TAKEN' || code === 'EMAIL_EXISTS') {
      throw new Error('An account with this email already exists.');
    }
    if (res.status === 429) {
      throw new Error(
        'Too many attempts. Please wait a moment before trying again.',
      );
    }
    console.error('[auth/signUp] Unexpected response:', res.status, payload);
    throw new Error(
      'Unable to create your account right now. Please try again.',
    );
  }

  return {
    message: payload?.message,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS).toISOString(),
    resendAvailableAt: payload?.data?.resendAvailableAt,
  };
}

export async function verifyEmail(
  input: VerifyEmailRequest,
): Promise<VerifyEmailResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/verify-email`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
      code: input.code,
      password: input.password,
    }),
  });

  const payload = (await res
    .json()
    .catch(() => null)) as ApiResponse<SessionData> | null;

  if (!res.ok) {
    const code = payload?.error?.code;
    if (code === 'OTP_EXPIRED' || code === 'CODE_EXPIRED') {
      throw new Error('Verification code has expired. Please request a new one.');
    }
    if (
      res.status === 401 ||
      code === 'OTP_INVALID' ||
      code === 'INVALID_OTP' ||
      code === 'INVALID_CODE'
    ) {
      throw new Error('Invalid or expired verification code.');
    }
    if (res.status === 403) {
      throw new Error('Verification is not allowed for this account.');
    }
    if (res.status === 429) {
      throw new Error(
        'Too many verification attempts. Please wait before trying again.',
      );
    }
    console.error('[auth/verifyEmail] Unexpected response:', res.status, payload);
    throw new Error('Unable to verify your email right now. Please try again.');
  }

  const accessToken = payload?.data?.accessToken;
  const userDto = payload?.data?.user;

  if (!accessToken || !userDto) {
    console.error('[auth/verifyEmail] Malformed success payload:', payload);
    throw new Error('Unable to verify your email right now. Please try again.');
  }

  return {
    accessToken,
    user: mapUserDtoToUser(userDto),
  };
}

export async function resendVerification(
  input: ResendVerificationRequest,
): Promise<ResendVerificationResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
    }),
  });

  const payload = (await res.json().catch(() => null)) as ApiResponse<{
    resendAvailableAt?: string;
  }> | null;

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(
        'Too many attempts. Please wait a moment before trying again.',
      );
    }
    console.error(
      '[auth/resendVerification] Unexpected response:',
      res.status,
      payload,
    );
    throw new Error(
      'Unable to resend verification code right now. Please try again.',
    );
  }

  return {
    message: payload?.message,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS).toISOString(),
    resendAvailableAt: payload?.data?.resendAvailableAt,
  };
}

export async function requestPasswordReset(
  input: RequestPasswordResetRequest,
): Promise<RequestPasswordResetResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/password-reset/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
    }),
  });

  const payload = (await res.json().catch(() => null)) as ApiResponse<{
    resendAvailableAt?: string;
  }> | null;

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(
        'Too many attempts. Please wait a moment before trying again.',
      );
    }
    console.error(
      '[auth/requestPasswordReset] Unexpected response:',
      res.status,
      payload,
    );
    throw new Error(
      'Unable to send reset verification code right now. Please try again.',
    );
  }

  return {
    message: payload?.message,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS).toISOString(),
    resendAvailableAt: payload?.data?.resendAvailableAt,
  };
}

export async function verifyPasswordReset(
  input: VerifyPasswordResetRequest,
): Promise<VerifyPasswordResetResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/password-reset/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
      code: input.code,
    }),
  });

  const payload = (await res.json().catch(() => null)) as ApiResponse<{
    resetToken?: string;
  }> | null;

  if (!res.ok) {
    const code = payload?.error?.code;
    if (
      code === 'OTP_EXPIRED' ||
      code === 'CODE_EXPIRED' ||
      code === 'RESET_CODE_EXPIRED'
    ) {
      throw new Error('Verification code has expired. Please request a new one.');
    }
    if (
      res.status === 401 ||
      code === 'INVALID_RESET_CODE' ||
      code === 'OTP_INVALID' ||
      code === 'INVALID_OTP' ||
      code === 'INVALID_CODE'
    ) {
      throw new Error('Invalid or expired verification code.');
    }
    if (res.status === 429) {
      throw new Error(
        'Too many verification attempts. Please wait before trying again.',
      );
    }
    console.error(
      '[auth/verifyPasswordReset] Unexpected response:',
      res.status,
      payload,
    );
    throw new Error(
      'Unable to verify reset code right now. Please try again.',
    );
  }

  const resetToken = payload?.data?.resetToken;
  if (!resetToken) {
    console.error(
      '[auth/verifyPasswordReset] Malformed success payload:',
      payload,
    );
    throw new Error(
      'Unable to verify reset code right now. Please try again.',
    );
  }

  return { resetToken };
}

export async function confirmPasswordReset(
  input: ConfirmPasswordResetRequest,
): Promise<ConfirmPasswordResetResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/password-reset/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resetToken: input.resetToken,
      newPassword: input.newPassword,
    }),
  });

  const payload = (await res
    .json()
    .catch(() => null)) as ApiResponse<unknown> | null;

  if (!res.ok) {
    const code = payload?.error?.code;
    if (
      res.status === 401 ||
      code === 'INVALID_RESET_CODE' ||
      code === 'INVALID_RESET_TOKEN' ||
      code === 'RESET_TOKEN_EXPIRED'
    ) {
      throw new Error(
        'Your reset session has expired. Please request a new verification code.',
      );
    }
    if (res.status === 429) {
      throw new Error(
        'Too many attempts. Please wait a moment before trying again.',
      );
    }
    console.error(
      '[auth/confirmPasswordReset] Unexpected response:',
      res.status,
      payload,
    );
    throw new Error(
      'Unable to reset your password right now. Please try again.',
    );
  }

  return { message: payload?.message };
}

export async function signOut(): Promise<void> {
  const res = await fetch(`${API_URL}/api/v1/auth/sign-out`, {
    method: 'POST',
    credentials: 'include',
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const payload = (await res
      .json()
      .catch(() => null)) as ApiResponse | null;
    console.error('[auth/signOut] Unexpected response:', res.status, payload);
    throw new Error('Unable to sign out right now. Please try again.');
  }
}

export async function refreshToken(): Promise<RefreshTokenResponse> {
  const res = await fetch(`${API_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  const payload = (await res
    .json()
    .catch(() => null)) as ApiResponse<SessionData> | null;

  if (!res.ok) {
    if (res.status !== 401) {
      console.error('[auth/refreshToken] Unexpected response:', res.status, payload);
    }
    throw new Error('Your session has expired. Please sign in again.');
  }

  const accessToken = payload?.data?.accessToken;
  if (!accessToken) {
    console.error('[auth/refreshToken] Malformed success payload:', payload);
    throw new Error('Your session has expired. Please sign in again.');
  }

  return {
    accessToken,
    user: payload.data?.user ? mapUserDtoToUser(payload.data.user) : undefined,
  };
}

export async function fetchWithRefresh(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const res = await fetch(input, {
    credentials: 'include',
    ...init,
  });

  if (res.status !== 401) {
    return res;
  }

  const { accessToken } = await refreshToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);

  return fetch(input, {
    credentials: 'include',
    ...init,
    headers,
  });
}
