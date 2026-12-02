import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  RESET_TOKEN_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SIGN_IN_PATH,
} from './constants';
import { isSessionTokenValid } from './token';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;
const RESET_TOKEN_MAX_AGE_SECONDS = 60 * 10;

export async function getAuthCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function requireSession(): Promise<string> {
  const token = (await getAuthCookie())?.trim();

  if (!token || !isSessionTokenValid(token)) {
    redirect(SIGN_IN_PATH);
  }

  return token;
}

export async function setAuthCookie(accessToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getResetTokenCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(RESET_TOKEN_COOKIE_NAME)?.value;
}

export async function setResetTokenCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(RESET_TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: RESET_TOKEN_MAX_AGE_SECONDS,
  });
}

export async function clearResetTokenCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(RESET_TOKEN_COOKIE_NAME);
}
