import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  DEFAULT_AUTH_REDIRECT,
  SESSION_COOKIE_NAME,
  SIGN_IN_PATH,
} from '@/features/auth/constants';
import { getSafeRedirectPath } from '@/features/auth/mappers';

const PROTECTED_PREFIXES = ['/w', '/workspaces', '/account'] as const;
const AUTH_ENTRY_ROUTES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
] as const;

function matchesPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isSessionTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return false;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const hasValidSession = isSessionTokenValid(sessionToken);

  if (matchesPrefix(pathname, PROTECTED_PREFIXES) && !hasValidSession) {
    const nextPath = getSafeRedirectPath(`${pathname}${search}`);
    const signInUrl = new URL(SIGN_IN_PATH, request.url);
    signInUrl.searchParams.set('next', nextPath);
    const response = NextResponse.redirect(signInUrl);
    if (sessionToken) response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (matchesPrefix(pathname, AUTH_ENTRY_ROUTES) && hasValidSession) {
    const safeTarget = getSafeRedirectPath(
      searchParams.get('next'),
      DEFAULT_AUTH_REDIRECT,
    );
    return NextResponse.redirect(new URL(safeTarget, request.url));
  }

  const response = NextResponse.next();
  if (sessionToken && !hasValidSession) {
    response.cookies.delete(SESSION_COOKIE_NAME);
  }
  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
