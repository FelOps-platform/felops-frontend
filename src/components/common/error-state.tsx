"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

export interface ErrorStateProps {
  description: string;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  icon?: ReactNode;
  className?: string;
}

export function ErrorState({
  description,
  title = "Something went wrong",
  onRetry,
  retryLabel = "Retry",
  icon,
  className = "",
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={`flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center sm:p-14 ${className}`}
    >
      <span
        aria-hidden="true"
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600"
      >
        {icon ?? <AlertCircle className="h-7 w-7" />}
      </span>

      <h2 className="text-lg font-bold text-neutral-900">{title}</h2>

      <p className="mt-1.5 max-w-md text-sm text-neutral-500">{description}</p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-secondary-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:w-auto"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      ) : null}
    </section>
  );
}
