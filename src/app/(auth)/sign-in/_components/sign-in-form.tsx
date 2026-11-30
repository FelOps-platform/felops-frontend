"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button } from "@/components/ui";
import {
  DEFAULT_AUTH_REDIRECT,
  getSafeRedirectPath,
  signInSchema,
  type SignInInput,
} from "@/features/auth";
import {
  resendVerificationAction,
  signInAction,
  verifyEmailAction,
} from "@/features/auth/actions";
import {
  AuthField,
  PasswordField,
  VerifyOtpModal,
} from "@/features/auth/components";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [hideResetNotice, setHideResetNotice] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");

  const isPasswordReset = searchParams.get("reset") === "true" && !hideResetNotice;
  const rawNext = searchParams.get("next");
  const safeRedirectPath = getSafeRedirectPath(rawNext, DEFAULT_AUTH_REDIRECT);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onTouched",
    shouldFocusError: true,
  });

  const onSubmit = async (data: SignInInput) => {
    setGeneralError(null);
    setHideResetNotice(true);
    const result = await signInAction(data);
    if (result.ok) {
      router.replace(safeRedirectPath);
      router.refresh();
      return;
    }

    if (result.unverified) {
      setPendingEmail(data.email);
      setPendingPassword(data.password);
      setOtpError(undefined);
      setIsOtpModalOpen(true);
      return;
    }

    setGeneralError(result.error);
  };

  const handleVerifyOtp = async (otpCode: string): Promise<boolean> => {
    setIsVerifyingOtp(true);
    setOtpError(undefined);
    const result = await verifyEmailAction({
      email: pendingEmail,
      code: otpCode,
      password: pendingPassword,
    });
    setIsVerifyingOtp(false);

    if (result.ok) {
      setPendingPassword("");
      setIsOtpModalOpen(false);
      router.replace(safeRedirectPath);
      router.refresh();
      return true;
    }

    setOtpError(result.error);
    return false;
  };

  const handleResendOtp = async () => {
    setOtpError(undefined);
    const result = await resendVerificationAction({ email: pendingEmail });
    if (!result.ok) {
      setOtpError(result.error);
    }
  };

  const signUpHref = rawNext
    ? `/sign-up?next=${encodeURIComponent(safeRedirectPath)}`
    : "/sign-up";

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-secondary-50">
          Sign In
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Log in to access your FelOps account.

        </p>
      </div>

      {generalError ? (
        <Alert variant="error" className="mb-4">
          {generalError}
        </Alert>
      ) : isPasswordReset ? (
        <Alert variant="success" className="mb-4">
          Your password has been updated. Please sign in.
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register("email")}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          disabled={isSubmitting}
          error={errors.password?.message}
          labelRight={
            <Link
              href="/forgot-password"
              className="text-xs text-neutral-400 hover:text-secondary-50 transition-colors"
            >
              Forgot password?
            </Link>
          }
          {...register("password")}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full mt-2"
        >
          {isSubmitting ? "Signing In..." : "Sign In"}
        </Button>

        <div className="flex items-center justify-center text-xs text-neutral-400 pt-2 gap-1.5">
          <span>Don&apos;t have an account?</span>
          <Link
            href={signUpHref}
            className="text-secondary-50 font-medium hover:underline hover:text-neutral-50 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </form>

      <VerifyOtpModal
        isOpen={isOtpModalOpen}
        onClose={() => {
          setIsOtpModalOpen(false);
          setPendingPassword("");
        }}
        email={pendingEmail}
        isVerifying={isVerifyingOtp}
        error={otpError}
        onClearError={() => setOtpError(undefined)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
      />
    </div>
  );
}
