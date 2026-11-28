'use server';

import { redirect } from 'next/navigation';
import { SIGN_IN_PATH } from './constants';
import {
  acceptInviteToken,
  signOutByToken,
  validateResetTokenStatus,
} from './service';
import {
  clearSessionCookie,
  createResetTokenCookie,
  getSession,
  getSessionToken,
} from './session.server';

/**
 * Terminates the current session on the server, clears the httpOnly session cookie,
 * and redirects to the sign-in screen.
 */
export async function logoutAction(): Promise<never> {
  const token = await getSessionToken();
  try {
    await signOutByToken(token);
  } finally {
    await clearSessionCookie();
  }
  redirect(SIGN_IN_PATH);
}

/**
 * Validates a password reset link token on the server and stores it in an httpOnly cookie
 * so the token is never persisted in URL search parameters.
 */
export async function exchangeResetTokenAction(
  token: string
): Promise<{ ok: boolean; message?: string }> {
  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false, message: 'Reset token is required.' };
  }

  const validation = await validateResetTokenStatus(trimmed);
  if (validation.status !== 'valid' || !validation.expiresAt) {
    return {
      ok: false,
      message:
        validation.status === 'expired'
          ? 'This password reset link has expired.'
          : 'This password reset link is invalid or has already been used.',
    };
  }

  await createResetTokenCookie(trimmed, validation.expiresAt);
  return { ok: true };
}

/**
 * Accepts a workspace invitation for an authenticated user and navigates to the workspace.
 */
export async function acceptInviteAction(token: string): Promise<never> {
  const session = await getSession();
  if (!session) {
    redirect(`${SIGN_IN_PATH}?next=${encodeURIComponent(`/invite/${token}`)}`);
  }

  const accepted = await acceptInviteToken(token);
  redirect(`/w/${accepted.workspaceId}`);
}
