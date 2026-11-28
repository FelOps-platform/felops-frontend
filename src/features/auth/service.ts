import {
  AuthApiError,
  type AuthApiErrorMeta,
  type AuthErrorCode,
  type ForgotPasswordRequest,
  type ForgotPasswordResponse,
  type InviteDetails,
  type ResendCodeRequest,
  type ResendCodeResponse,
  type ResetPasswordRequest,
  type ResetPasswordResponse,
  type ResetTokenValidation,
  type Session,
  type SignInRequest,
  type SignUpRequest,
  type SignUpResponse,
  type VerifyEmailRequest,
  type VerifyResetCodeRequest,
  type VerifyResetCodeResponse,
} from './types';

interface ApiErrorPayload {
  code?: AuthErrorCode;
  message?: string;
  expiresAt?: string;
  resendAvailableAt?: string;
}

function getAuthApiBaseUrl(): string {
  const url =
    typeof window === 'undefined'
      ? process.env.AUTH_API_URL || process.env.NEXT_PUBLIC_API_URL
      : process.env.NEXT_PUBLIC_API_URL;

  return (url ?? '').replace(/\/+$/, '');
}

async function parseErrorAndThrow(response: Response): Promise<never> {
  let payload: ApiErrorPayload | null = null;
  try {
    payload = (await response.json()) as ApiErrorPayload;
  } catch {
    payload = null;
  }

  const meta: AuthApiErrorMeta | undefined =
    payload?.expiresAt || payload?.resendAvailableAt
      ? {
          expiresAt: payload.expiresAt,
          resendAvailableAt: payload.resendAvailableAt,
        }
      : undefined;

  throw new AuthApiError(
    payload?.message || 'Authentication request failed.',
    payload?.code ?? 'UNKNOWN',
    response.status,
    undefined,
    meta
  );
}

async function requestAuth<TResponse>(
  endpoint: string,
  options: RequestInit = {}
): Promise<TResponse> {
  const baseUrl = getAuthApiBaseUrl();
  if (!baseUrl) {
    throw new AuthApiError(
      'Authentication backend URL is not configured.',
      'NETWORK',
      503
    );
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      cache: 'no-store',
      credentials: 'include',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });
  } catch (err: unknown) {
    throw new AuthApiError(
      'Unable to reach authentication service.',
      'NETWORK',
      0,
      err
    );
  }

  if (!response.ok) {
    await parseErrorAndThrow(response);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

/**
 * Server-side sign-in returning both Session and an opaque sessionToken for httpOnly cookies.
 */
export async function signInWithToken(
  input: SignInRequest
): Promise<{ session: Session; sessionToken: string }> {
  return requestAuth<{ session: Session; sessionToken: string }>(
    '/auth/sign-in',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

/**
 * Server-side email verification returning both Session and an opaque sessionToken.
 */
export async function verifyEmailWithToken(
  input: VerifyEmailRequest
): Promise<{ session: Session; sessionToken: string }> {
  return requestAuth<{ session: Session; sessionToken: string }>(
    '/auth/verify-email',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

/**
 * Validate a session token against the backend authentication service.
 * Fails closed (returns null) when unconfigured, invalid, or expired.
 */
export async function getSessionByToken(
  sessionToken: string | null | undefined
): Promise<Session | null> {
  if (!sessionToken || !getAuthApiBaseUrl()) {
    return null;
  }

  try {
    const data = await requestAuth<{ session: Session | null }>('/auth/session', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${sessionToken}`,
      },
    });
    return data.session ?? null;
  } catch {
    return null;
  }
}

/**
 * Validate whether a short-lived resetToken is active, expired, used, or invalid.
 * Fails closed (`status: 'invalid'`) when unconfigured or rejected.
 */
export async function validateResetTokenStatus(
  resetToken: string | null | undefined
): Promise<ResetTokenValidation> {
  if (!resetToken || !getAuthApiBaseUrl()) {
    return { status: 'invalid' };
  }

  try {
    return await requestAuth<ResetTokenValidation>(
      '/auth/reset-token/validate',
      {
        method: 'POST',
        body: JSON.stringify({ resetToken }),
      }
    );
  } catch {
    return { status: 'invalid' };
  }
}

/**
 * Validate a workspace invitation token against the backend.
 * Fails closed (`status: 'invalid'`) when unconfigured or rejected.
 */
export async function validateInviteToken(token: string): Promise<InviteDetails> {
  const invalidInvite: InviteDetails = {
    token,
    status: 'invalid',
    workspaceId: '',
    workspaceName: '',
    inviterName: '',
    role: 'Member',
    expiresAt: new Date(0).toISOString(),
  };

  if (!token || !getAuthApiBaseUrl()) {
    return invalidInvite;
  }

  try {
    return await requestAuth<InviteDetails>(
      `/auth/invites/${encodeURIComponent(token)}`,
      { method: 'GET' }
    );
  } catch {
    return invalidInvite;
  }
}

/**
 * Accept a workspace invitation token on the backend.
 */
export async function acceptInviteToken(token: string): Promise<InviteDetails> {
  return requestAuth<InviteDetails>(
    `/auth/invites/${encodeURIComponent(token)}/accept`,
    { method: 'POST' }
  );
}

/**
 * Revoke a session token on the backend authentication service.
 */
export async function signOutByToken(
  sessionToken?: string | null
): Promise<void> {
  if (!sessionToken || !getAuthApiBaseUrl()) {
    return;
  }

  await requestAuth<void>('/auth/sign-out', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${sessionToken}`,
    },
  });
}

/**
 * Authenticate an existing verified user with email and password.
 */
export async function signIn(input: SignInRequest): Promise<Session> {
  const data = await requestAuth<{ session: Session }>('/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.session;
}

/**
 * Register a new user account and dispatch an email verification code.
 */
export async function signUp(input: SignUpRequest): Promise<SignUpResponse> {
  return requestAuth<SignUpResponse>('/auth/sign-up', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Verify a user's email address using the 6-digit OTP code and create a session.
 */
export async function verifyEmail(input: VerifyEmailRequest): Promise<Session> {
  const data = await requestAuth<{ session: Session }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.session;
}

/**
 * Re-issue a 6-digit OTP code for email verification or password reset.
 */
export async function resendCode(
  input: ResendCodeRequest
): Promise<ResendCodeResponse> {
  return requestAuth<ResendCodeResponse>('/auth/resend-code', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Initiate password reset flow by requesting a reset OTP.
 */
export async function forgotPassword(
  input: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> {
  return requestAuth<ForgotPasswordResponse>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Verify a password reset OTP and obtain a short-lived single-use resetToken.
 */
export async function verifyResetCode(
  input: VerifyResetCodeRequest
): Promise<VerifyResetCodeResponse> {
  return requestAuth<VerifyResetCodeResponse>('/auth/verify-reset-code', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Complete password reset using a valid, non-expired single-use resetToken.
 */
export async function resetPassword(
  input: ResetPasswordRequest
): Promise<ResetPasswordResponse> {
  return requestAuth<ResetPasswordResponse>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Terminate the current authenticated session.
 */
export async function signOut(): Promise<void> {
  await requestAuth<void>('/auth/sign-out', {
    method: 'POST',
  });
}

/**
 * Retrieve the active authenticated session, or null if unauthenticated/expired.
 */
export async function getSession(): Promise<Session | null> {
  if (!getAuthApiBaseUrl()) {
    return null;
  }

  try {
    const data = await requestAuth<{ session: Session | null }>('/auth/session', {
      method: 'GET',
    });
    return data.session ?? null;
  } catch {
    return null;
  }
}
