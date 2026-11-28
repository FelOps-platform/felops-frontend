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
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Simple route protection checking for the auth session cookie.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(SESSION_COOKIE_NAME)?.value
  );

  if (matchesPrefix(pathname, PROTECTED_PREFIXES) && !hasSessionCookie) {
    const nextPath = getSafeRedirectPath(`${pathname}${search}`);
    const signInUrl = new URL(SIGN_IN_PATH, request.url);
    signInUrl.searchParams.set('next', nextPath);
    return NextResponse.redirect(signInUrl);
  }

  if (matchesPrefix(pathname, AUTH_ENTRY_ROUTES) && hasSessionCookie) {
    const safeTarget = getSafeRedirectPath(
      searchParams.get('next'),
      DEFAULT_AUTH_REDIRECT
    );
    return NextResponse.redirect(new URL(safeTarget, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
