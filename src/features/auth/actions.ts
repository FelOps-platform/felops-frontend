'use server';

import { redirect } from 'next/navigation';
import { SIGN_IN_PATH } from './constants';
import { clearAuthCookie, setAuthCookie } from './session.server';

export async function setSessionAction(accessToken: string): Promise<void> {
  await setAuthCookie(accessToken);
}

export async function clearSessionAction(): Promise<void> {
  await clearAuthCookie();
}

export async function logoutAction(): Promise<never> {
  await clearAuthCookie();
  redirect(SIGN_IN_PATH);
}
