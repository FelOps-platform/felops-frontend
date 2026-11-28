import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Reset Password | FelOps",
  description: "Continue resetting your FelOps account password.",
};

async function ResetTokenContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  void token;

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-secondary-50">
          Reset Password
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Continue to set a new password for your account.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href="/reset-password"
          className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-secondary-500 text-secondary-50 hover:bg-secondary-600 text-sm font-semibold transition-colors"
        >
          Continue to Reset Password
        </Link>
        <Link
          href="/sign-in"
          className="text-center text-xs text-neutral-400 hover:text-secondary-50 transition-colors"
        >
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordTokenPage({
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
      <ResetTokenContent params={params} />
    </Suspense>
  );
}
