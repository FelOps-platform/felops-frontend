import React, { forwardRef } from "react";

export interface SwitchProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "onClick"
  > {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  surface?: "dark" | "light";
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className = "",
      checked,
      onCheckedChange,
      disabled = false,
      surface = "dark",
      ...props
    },
    ref,
  ) => {
    const trackStyles = checked
      ? "bg-secondary-500"
      : surface === "light"
        ? "bg-neutral-300"
        : "bg-secondary-50/20";

    const focusOffsetStyles =
      surface === "light"
        ? "focus-visible:ring-offset-neutral-50"
        : "focus-visible:ring-offset-secondary-950";

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/50 focus-visible:ring-offset-2 ${focusOffsetStyles} disabled:cursor-not-allowed disabled:opacity-50 ${trackStyles} ${className}`}
        {...props}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 rounded-full bg-neutral-50 shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    );
  },
);

Switch.displayName = "Switch";
