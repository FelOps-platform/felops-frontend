"use client";

import { Plug, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  ...ACTION_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  })),
];

const AVAILABILITY_OPTIONS = [
  { value: "all", label: "All availability" },
  ...ACTION_AVAILABILITIES.map((availability) => ({
    value: availability,
    label: availability,
  })),
];

const SIDE_EFFECT_OPTIONS = [
  { value: "all", label: "All side effects" },
  ...ACTION_SIDE_EFFECTS.map((sideEffect) => ({
    value: sideEffect,
    label: sideEffect,
  })),
];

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
        <div>
          <label htmlFor="actions-category" className="sr-only">
            Filter by category
          </label>
          <Select
            id="actions-category"
            value={selectedCategory}
            onValueChange={(value) =>
              onCategoryChange(value as ActionCategory | "all")
            }
            options={CATEGORY_OPTIONS}
          />
        </div>

        <div>
          <label htmlFor="actions-availability" className="sr-only">
            Filter by availability
          </label>
          <Select
            id="actions-availability"
            value={selectedAvailability}
            onValueChange={(value) =>
              onAvailabilityChange(value as ActionAvailability | "all")
            }
            options={AVAILABILITY_OPTIONS}
          />
        </div>

        <div>
          <label htmlFor="actions-side-effect" className="sr-only">
            Filter by side effect
          </label>
          <Select
            id="actions-side-effect"
            value={selectedSideEffect}
            onValueChange={(value) =>
              onSideEffectChange(value as ActionSideEffect | "all")
            }
            options={SIDE_EFFECT_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}
