"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button } from "@/components/ui";
import {
  DEFAULT_AUTH_REDIRECT,
  getSafeRedirectPath,
  signUpSchema,
  type SignUpInput,
} from "@/features/auth";
import {
  resendVerificationAction,
  signUpAction,
  verifyEmailAction,
} from "@/features/auth/actions";
import {
  AuthField,
  PasswordField,
  PasswordRequirements,
  VerifyOtpModal,
} from "@/features/auth/components";

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [generalError, setGeneralError] = useState<string | null>(null);

  const rawNext = searchParams.get("next");
  const safeRedirectPath = getSafeRedirectPath(rawNext, DEFAULT_AUTH_REDIRECT);

  // OTP Modal State
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string | undefined>(undefined);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [registeredPassword, setRegisteredPassword] = useState("");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
    mode: "onTouched",
    criteriaMode: "all",
    shouldFocusError: true,
  });

  const passwordValue = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  const onSubmit = async (data: SignUpInput) => {
    setGeneralError(null);
    const result = await signUpAction({
      name: data.fullName,
      email: data.email,
      password: data.password,
    });
    if (!result.ok) {
      setGeneralError(result.error);
      return;
    }

    setRegisteredEmail(data.email);
    setRegisteredPassword(data.password);
    setOtpError(undefined);
    setIsOtpModalOpen(true);
  };

  const handleVerifyOtp = async (otpCode: string): Promise<boolean> => {
    setIsVerifyingOtp(true);
    setOtpError(undefined);

    const result = await verifyEmailAction({
      email: registeredEmail,
      code: otpCode,
      password: registeredPassword,
    });
    setIsVerifyingOtp(false);

    if (result.ok) {
      setRegisteredPassword("");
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
    const result = await resendVerificationAction({ email: registeredEmail });
    if (!result.ok) {
      setOtpError(result.error);
    }
  };

  const signInHref = rawNext
    ? `/sign-in?next=${encodeURIComponent(safeRedirectPath)}`
    : "/sign-in";

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-secondary-50">
          Create your account
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Securely create your account in seconds.
        </p>
      </div>

      {generalError ? (
        <Alert variant="error" className="mb-4">
          {generalError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField
          id="fullName"
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          disabled={isSubmitting}
          error={errors.fullName?.message}
          {...register("fullName")}
        />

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

        <div className="space-y-2">
          <PasswordField
            id="password"
            label="Password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            hintId="password-requirements"
            disabled={isSubmitting}
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordRequirements
            id="password-requirements"
            value={passwordValue}
            showFailures={Boolean(errors.password || isSubmitted)}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full mt-2"
        >
          {isSubmitting ? "Creating Account..." : "Sign Up"}
        </Button>

        <div className="flex items-center justify-center text-xs text-neutral-400 pt-2 gap-1.5">
          <span>Already have an account?</span>
          <Link
            href={signInHref}
            className="text-secondary-50 font-medium hover:underline hover:text-neutral-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </form>

      <VerifyOtpModal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        email={registeredEmail}
        isVerifying={isVerifyingOtp}
        error={otpError}
        onClearError={() => setOtpError(undefined)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
      />
    </div>
  );
}
