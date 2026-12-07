import type {
  KnowledgeItem,
  CreateKnowledgeInput,
  LegacyCreateKnowledgeInput,
  KnowledgeQueryParams,
} from "./types";
import { KnowledgeApiError } from "./types";

/**
 * Temporary service boundary until the authenticated Knowledge API is wired.
 *
 * The Knowledge UI is client-rendered and calls this module directly, so it
 * cannot access the server-only auth cookie. Returning an empty collection
 * keeps the list and the Agent Knowledge step in their designed empty state
 * without falling back to mock records.
 */
export async function getWorkspaceKnowledge(
  workspaceId: string,
  params?: KnowledgeQueryParams,
): Promise<KnowledgeItem[]> {
  void workspaceId;
  void params;

  return [];
}

function throwNotConnected(): never {
  throw new KnowledgeApiError(
    "Knowledge service is not connected yet. Please try again once the API is available.",
    "UPSTREAM_UNAVAILABLE",
    503,
  );
}

/**
 * Create a new knowledge source in a workspace.
 *
 * TODO: Replace with an authenticated POST /knowledge request once the
 * Knowledge API client and server action layer are in place.
 */
export async function createWorkspaceKnowledge(
  workspaceId: string,
  rawInput: CreateKnowledgeInput | LegacyCreateKnowledgeInput,
): Promise<KnowledgeItem> {
  void workspaceId;
  void rawInput;

  throwNotConnected();
}

/**
 * Retry processing an unavailable or failed knowledge item.
 *
 * TODO: Replace with POST /knowledge/{sourceId}/retry.
 */
export async function retryKnowledgeProcessing(
  workspaceId: string,
  itemId: string,
): Promise<KnowledgeItem> {
  void workspaceId;
  void itemId;

  throwNotConnected();
}

/**
 * Remove a knowledge item from a workspace.
 *
 * TODO: Replace with DELETE /knowledge/{sourceId}.
 */
export async function deleteWorkspaceKnowledge(
  workspaceId: string,
  itemId: string,
): Promise<void> {
  void workspaceId;
  void itemId;

  throwNotConnected();
}
