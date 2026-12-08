import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export interface WizardShellProps {
  backHref: string;
  backTitle?: string;
  title: string;
  subtitle?: string;
  backDisabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function WizardShell({
  backHref,
  backTitle = "Back",
  title,
  subtitle,
  backDisabled = false,
  children,
  className = "",
}: WizardShellProps) {
  const backClassName =
    "flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-50 text-secondary-950 shadow-xs transition-all hover:bg-secondary-900 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 cursor-pointer";

  return (
    <div className={`max-w-6xl mx-auto p-4 space-y-6 ${className}`}>
      {/* Wizard Header with back navigation and title */}
      <div className="flex justify-between items-center mb-8 pb-5">
        <div className="flex items-center gap-3.5">
          {backDisabled ? (
            <span
              aria-disabled="true"
              className={`${backClassName} opacity-50 cursor-not-allowed pointer-events-none`}
              title={backTitle}
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={5.5} />
            </span>
          ) : (
            <Link href={backHref} className={backClassName} title={backTitle}>
              <ChevronLeft className="w-5 h-5" strokeWidth={5.5} />
            </Link>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-50 tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-secondary-100 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}

export default WizardShell;
