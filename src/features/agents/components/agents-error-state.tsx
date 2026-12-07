"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";

interface AgentsErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function AgentsErrorState({
  message,
  onRetry,
}: AgentsErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-wrong-200 bg-wrong-50/60 p-8 text-center shadow-2xs sm:p-14"
    >
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-wrong-200 bg-wrong-100 text-wrong-600 shadow-xs">
        <TriangleAlert className="h-7 w-7" aria-hidden="true" />
      </span>

      <h2 className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg">
        Agents couldn&apos;t be loaded
      </h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-neutral-700">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-secondary-500 px-5 py-2.5 text-sm font-semibold text-secondary-50 shadow-xs transition-all hover:bg-secondary-600 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 active:scale-[0.99]"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  );
}

export default AgentsErrorState;
