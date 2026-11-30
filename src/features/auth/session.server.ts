import 'server-only';
import { cookies } from 'next/headers';
import {
  REFRESH_COOKIE_NAME,
  RESET_TOKEN_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from './constants';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const RESET_TOKEN_MAX_AGE_SECONDS = 60 * 10;

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

export async function getAuthCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function setAuthCookie(accessToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    accessToken,
    cookieOptions(SESSION_MAX_AGE_SECONDS),
  );
}

export async function getRefreshCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE_NAME)?.value;
}

export async function setRefreshCookie(refreshToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    REFRESH_COOKIE_NAME,
    refreshToken,
    cookieOptions(REFRESH_MAX_AGE_SECONDS),
  );
}

export async function getResetTokenCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(RESET_TOKEN_COOKIE_NAME)?.value;
}

export async function setResetTokenCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    RESET_TOKEN_COOKIE_NAME,
    token,
    cookieOptions(RESET_TOKEN_MAX_AGE_SECONDS),
  );
}

export async function clearResetTokenCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(RESET_TOKEN_COOKIE_NAME);
}

export async function clearAllAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(REFRESH_COOKIE_NAME);
  cookieStore.delete(RESET_TOKEN_COOKIE_NAME);
}
