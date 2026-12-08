import type { KnowledgeAvailability, KnowledgeType } from "./types";

export const KNOWLEDGE_TYPES: KnowledgeType[] = ["pdf", "docx", "txt", "url"];

export const KNOWLEDGE_AVAILABILITIES: KnowledgeAvailability[] = [
  "ready",
  "processing",
  "failed",
];

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;
export const MAX_SEARCH_LENGTH = 100;
