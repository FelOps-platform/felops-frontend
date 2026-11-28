import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Loader2, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Workspace Invitation | FelOps",
  description: "Review and accept your FelOps workspace invitation.",
};

async function InviteContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const returnPath = `/invite/${encodeURIComponent(token)}`;

  return (
    <div className="w-full space-y-6">
      <div className="space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-secondary-500/15 border border-secondary-500/30 flex items-center justify-center text-secondary-300">
          <Users className="w-5 h-5" aria-hidden="true" />
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-secondary-50">
          Workspace Invitation
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
          Sign in or create an account to accept this workspace invitation.
        </p>
      </div>

      <div className="space-y-3">
        <Link
          href={`/sign-in?next=${encodeURIComponent(returnPath)}`}
          className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-secondary-500 text-secondary-50 hover:bg-secondary-600 text-sm font-semibold transition-colors"
        >
          Sign In to Accept Invitation
        </Link>
        <Link
          href={`/sign-up?next=${encodeURIComponent(returnPath)}`}
          className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-transparent border border-secondary-50/20 text-secondary-50 hover:bg-secondary-900/40 text-sm font-semibold transition-colors"
        >
          Create Account to Join
        </Link>
      </div>
    </div>
  );
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-secondary-50" />
        </div>
      }
    >
      <InviteContent params={params} />
    </Suspense>
  );
}
