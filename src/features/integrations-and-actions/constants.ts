import type {
  ActionAvailability,
  ActionCategory,
  ActionSideEffect,
} from "./types";

export const ACTION_CATEGORIES: ActionCategory[] = [
  "ecommerce",
  "crm",
  "messaging",
  "accounting",
  "support",
  "productivity",
  "general",
];

export const ACTION_AVAILABILITIES: ActionAvailability[] = [
  "enabled",
  "disabled",
  "unavailable",
];

export const ACTION_SIDE_EFFECTS: ActionSideEffect[] = ["read", "write"];

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;
export const MAX_SEARCH_LENGTH = 100;
export const MAX_INTEGRATION_KEY_LENGTH = 50;
