import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getResetTokenCookie } from "@/features/auth/session.server";
import { ResetPasswordForm } from "./_components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password | FelOps",
  description: "Set a new password for your FelOps account.",
};

async function ResetPasswordGate() {
  const resetToken = await getResetTokenCookie();

  if (!resetToken) {
    redirect("/forgot-password");
  }

  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-secondary-50" />
        </div>
      }
    >
      <ResetPasswordGate />
    </Suspense>
  );
}
