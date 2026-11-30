'use server';

import { redirect } from 'next/navigation';
import { SIGN_IN_PATH } from './constants';
import { mapAuthError } from './mappers';
import {
  confirmPasswordReset,
  requestPasswordReset,
  resendVerification,
  signIn,
  signOut,
  signUp,
  verifyEmail,
  verifyPasswordReset,
} from './service';
import {
  clearAllAuthCookies,
  clearResetTokenCookie,
  getResetTokenCookie,
  setAuthCookie,
  setRefreshCookie,
  setResetTokenCookie,
} from './session.server';
import type {
  RequestPasswordResetRequest,
  ResendVerificationRequest,
  SignInRequest,
  SignUpRequest,
  VerifyEmailRequest,
  VerifyPasswordResetRequest,
} from './types';

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; unverified?: boolean };

export async function signInAction(
  input: SignInRequest,
): Promise<AuthActionResult> {
  try {
    const { accessToken, refreshToken } = await signIn(input);
    await setAuthCookie(accessToken);
    if (refreshToken) {
      await setRefreshCookie(refreshToken);
    }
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
    const { accessToken, refreshToken } = await verifyEmail(input);
    await setAuthCookie(accessToken);
    if (refreshToken) {
      await setRefreshCookie(refreshToken);
    }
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

export async function requestPasswordResetAction(
  input: RequestPasswordResetRequest,
): Promise<AuthActionResult> {
  try {
    await requestPasswordReset(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function verifyPasswordResetAction(
  input: VerifyPasswordResetRequest,
): Promise<AuthActionResult> {
  try {
    const { resetToken } = await verifyPasswordReset(input);
    await setResetTokenCookie(resetToken);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function confirmPasswordResetAction(
  newPassword: string,
): Promise<AuthActionResult> {
  const resetToken = await getResetTokenCookie();
  if (!resetToken) {
    return {
      ok: false,
      error:
        'Your reset session has expired. Please request a new verification code.',
    };
  }

  try {
    await confirmPasswordReset({ resetToken, newPassword });
    await clearResetTokenCookie();
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: mapAuthError(err) };
  }
}

export async function logoutAction(): Promise<never> {
  try {
    await signOut();
  } catch (err) {
    console.error('[auth/logoutAction] Sign-out error:', err);
  } finally {
    await clearAllAuthCookies();
  }
  redirect(SIGN_IN_PATH);
}
