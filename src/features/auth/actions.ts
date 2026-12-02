'use server';

import { redirect } from 'next/navigation';
import { SIGN_IN_PATH } from './constants';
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
  clearAuthCookie,
  clearResetTokenCookie,
  getResetTokenCookie,
  setAuthCookie,
  setResetTokenCookie,
} from './session.server';
import type {
  AuthActionResult,
  RequestPasswordResetRequest,
  ResendVerificationRequest,
  SignInRequest,
  SignUpRequest,
  VerifyEmailRequest,
  VerifyPasswordResetRequest,
} from './types';

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'Something went wrong. Please try again.';
}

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
    return { ok: false, error: getErrorMessage(err), unverified };
  }
}

export async function signUpAction(
  input: SignUpRequest,
): Promise<AuthActionResult> {
  try {
    await signUp(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: getErrorMessage(err) };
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
    return { ok: false, error: getErrorMessage(err) };
  }
}

export async function resendVerificationAction(
  input: ResendVerificationRequest,
): Promise<AuthActionResult> {
  try {
    await resendVerification(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: getErrorMessage(err) };
  }
}

export async function requestPasswordResetAction(
  input: RequestPasswordResetRequest,
): Promise<AuthActionResult> {
  try {
    await requestPasswordReset(input);
    return { ok: true };
  } catch (err: unknown) {
    return { ok: false, error: getErrorMessage(err) };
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
    return { ok: false, error: getErrorMessage(err) };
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
    return { ok: false, error: getErrorMessage(err) };
  }
}

export async function clearSessionAction(): Promise<void> {
  await Promise.all([clearAuthCookie(), clearResetTokenCookie()]);
}

export async function signOutAction(): Promise<void> {
  await Promise.allSettled([
    signOut(),
    clearAuthCookie(),
    clearResetTokenCookie(),
  ]);
}

export async function logoutAction(): Promise<never> {
  await Promise.all([clearAuthCookie(), clearResetTokenCookie()]);
  redirect(SIGN_IN_PATH);
}
