import { mapUserDtoToUser } from './mappers';
import type { SignInRequest, SignInResponse, UserDto } from './types';

interface SignInApiPayload {
  data?: {
    accessToken?: string;
    user?: UserDto;
  };
  message?: string;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

function getSignInErrorMessage(status: number): string {
  if (status === 401) return 'Invalid email or password';
  if (status === 403) {
    return 'Please verify your email address before signing in.';
  }
  if (status === 429) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  return 'Unable to sign in right now. Please try again.';
}

export async function signIn(input: SignInRequest): Promise<SignInResponse> {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error('Unable to sign in right now. Please try again.');
  }

  const res = await fetch(`${baseUrl}/api/v1/auth/sign-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
    }),
  });

  const payload = (await res
    .json()
    .catch(() => null)) as SignInApiPayload | null;

  if (!res.ok) {
    if (res.status !== 401 && res.status !== 403 && res.status !== 429) {
      console.error('[auth/signIn] Unexpected response:', res.status, payload);
    }
    throw new Error(getSignInErrorMessage(res.status));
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
