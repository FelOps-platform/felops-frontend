"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
}

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  variant?: "card" | "inline";
  className?: string;
}

const actionBaseClassName =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:w-auto";

const primaryActionClassName = `${actionBaseClassName} bg-secondary-500 text-white hover:bg-secondary-600`;

const secondaryActionClassName = `${actionBaseClassName} border border-neutral-300 bg-neutral-50 text-neutral-900 hover:bg-neutral-100`;

function StateAction({
  action,
  primary,
}: {
  action: EmptyStateAction;
  primary: boolean;
}) {
  const className = primary ? primaryActionClassName : secondaryActionClassName;

  const content = (
    <>
      {action.icon}
      <span>{action.label}</span>
    </>
  );

  if (action.href) {
    return (
      <Link href={action.href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  variant = "card",
  className = "",
}: EmptyStateProps) {
  return (
    <section
      aria-label={title}
      className={`flex flex-col items-center justify-center text-center ${
        variant === "card"
          ? "rounded-2xl border border-neutral-200 bg-neutral-50 p-8 sm:p-14"
          : "p-8"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-neutral-900 text-white"
      >
        {icon}
      </span>

      <h2 className="text-lg font-bold text-neutral-900">{title}</h2>

      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-neutral-500">
          {description}
        </p>
      ) : null}

      {primaryAction || secondaryAction ? (
        <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          {primaryAction ? (
            <StateAction action={primaryAction} primary />
          ) : null}
          {secondaryAction ? (
            <StateAction action={secondaryAction} primary={false} />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
