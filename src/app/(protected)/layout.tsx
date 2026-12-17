import { connection } from 'next/server';
import { requireSession } from '@/features/auth/session.server';

export const instant = false;

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  await requireSession();
  return children;
}
