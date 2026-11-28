import type { Metadata } from "next";
import { ResetPasswordForm } from "./_components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password | FelOps",
  description: "Set a new password for your FelOps account.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
