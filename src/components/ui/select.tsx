"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  className?: string;
  "aria-label"?: string;
}

export function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  className = "",
  "aria-label": ariaLabel,
}: SelectProps) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-secondary-50/20 bg-secondary-950/60 px-3 text-xs capitalize text-secondary-50 transition-colors hover:border-secondary-50/30 focus:border-secondary-500 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 data-[placeholder]:text-neutral-500 sm:text-sm ${className}`}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-neutral-500"
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-secondary-50/15 bg-secondary-900 text-secondary-50 shadow-2xl"
        >
          <SelectPrimitive.Viewport className="overflow-y-auto p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex cursor-pointer select-none items-center rounded-lg py-2 pl-3 pr-8 text-xs capitalize text-secondary-100 outline-none transition-colors data-[highlighted]:bg-secondary-50/10 data-[highlighted]:text-secondary-50 data-[state=checked]:bg-secondary-50/5 data-[state=checked]:text-secondary-50 sm:text-sm"
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex items-center">
                  <Check
                    className="h-3.5 w-3.5 text-secondary-400"
                    aria-hidden="true"
                  />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
