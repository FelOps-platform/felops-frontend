'use server';

import { redirect } from 'next/navigation';
import { SIGN_IN_PATH } from './constants';
import { mapAuthError } from './mappers';
import { resendVerification, signIn, signUp, verifyEmail } from './service';
import { clearAuthCookie, setAuthCookie } from './session.server';
import type {
  ResendVerificationRequest,
  SignInRequest,
  SignUpRequest,
  VerifyEmailRequest,
} from './types';

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; unverified?: boolean };

export async function signInAction(
  input: SignInRequest,
): Promise<AuthActionResult> {
  try {
    const { accessToken } = await signIn(input);
    await setAuthCookie(accessToken);
    return { ok: true };
  } catch (err: unknown) {
    const unverified =
      err instanceof Error && err.message === 'EMAIL_NOT_VERIFIED';
    return { ok: false, error: mapAuthError(err), unverified };
  }
}

export async function signUpAction(
  input: SignUpRequest,
): Promise<AuthActionResult> {
  try {
    await signUp(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function verifyEmailAction(
  input: VerifyEmailRequest,
): Promise<AuthActionResult> {
  try {
    const { accessToken } = await verifyEmail(input);
    await setAuthCookie(accessToken);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function resendVerificationAction(
  input: ResendVerificationRequest,
): Promise<AuthActionResult> {
  try {
    await resendVerification(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function clearSessionAction(): Promise<void> {
  await clearAuthCookie();
}

export async function logoutAction(): Promise<never> {
  await clearAuthCookie();
  redirect(SIGN_IN_PATH);
}
