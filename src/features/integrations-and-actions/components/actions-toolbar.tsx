"use client";

import { ChevronDown, Plug, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ACTION_AVAILABILITIES,
  ACTION_CATEGORIES,
  ACTION_SIDE_EFFECTS,
  MAX_INTEGRATION_KEY_LENGTH,
  MAX_SEARCH_LENGTH,
} from "../constants";
import type {
  ActionAvailability,
  ActionCategory,
  ActionSideEffect,
} from "../types";

interface ActionsToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
  integrationQuery: string;
  onIntegrationChange: (value: string) => void;
  onIntegrationFocus?: () => void;
  onIntegrationBlur?: () => void;
  selectedCategory: ActionCategory | "all";
  onCategoryChange: (value: ActionCategory | "all") => void;
  selectedAvailability: ActionAvailability | "all";
  onAvailabilityChange: (value: ActionAvailability | "all") => void;
  selectedSideEffect: ActionSideEffect | "all";
  onSideEffectChange: (value: ActionSideEffect | "all") => void;
}

const selectClassName =
  "h-10 w-full appearance-none rounded-xl border border-secondary-50/20 bg-secondary-950/60 pl-3 pr-9 text-xs capitalize text-secondary-50 transition-colors hover:border-secondary-50/30 focus:border-secondary-500 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 sm:text-sm cursor-pointer";

export function ActionsToolbar({
  searchQuery,
  onSearchChange,
  onSearchFocus,
  onSearchBlur,
  integrationQuery,
  onIntegrationChange,
  onIntegrationFocus,
  onIntegrationBlur,
  selectedCategory,
  onCategoryChange,
  selectedAvailability,
  onAvailabilityChange,
  selectedSideEffect,
  onSideEffectChange,
}: ActionsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            placeholder="Search Actions by name or description..."
            aria-label="Search Actions by name or description"
            maxLength={MAX_SEARCH_LENGTH}
            className="h-10 pl-10 pr-10"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-secondary-50/10 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="relative w-full sm:w-48">
          <Plug
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <Input
            type="text"
            value={integrationQuery}
            onChange={(event) => onIntegrationChange(event.target.value)}
            onFocus={onIntegrationFocus}
            onBlur={onIntegrationBlur}
            placeholder="Integration key"
            aria-label="Filter by integration key"
            maxLength={MAX_INTEGRATION_KEY_LENGTH}
            className="h-10 pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:ml-auto">
        <div className="relative">
          <label htmlFor="actions-category" className="sr-only">
            Filter by category
          </label>
          <select
            id="actions-category"
            value={selectedCategory}
            onChange={(event) =>
              onCategoryChange(event.target.value as ActionCategory | "all")
            }
            className={selectClassName}
          >
            <option value="all">All categories</option>
            {ACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <label htmlFor="actions-availability" className="sr-only">
            Filter by availability
          </label>
          <select
            id="actions-availability"
            value={selectedAvailability}
            onChange={(event) =>
              onAvailabilityChange(
                event.target.value as ActionAvailability | "all",
              )
            }
            className={selectClassName}
          >
            <option value="all">All availability</option>
            {ACTION_AVAILABILITIES.map((availability) => (
              <option key={availability} value={availability}>
                {availability}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <label htmlFor="actions-side-effect" className="sr-only">
            Filter by side effect
          </label>
          <select
            id="actions-side-effect"
            value={selectedSideEffect}
            onChange={(event) =>
              onSideEffectChange(event.target.value as ActionSideEffect | "all")
            }
            className={selectClassName}
          >
            <option value="all">All side effects</option>
            {ACTION_SIDE_EFFECTS.map((sideEffect) => (
              <option key={sideEffect} value={sideEffect}>
                {sideEffect}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
