import "server-only";

import { KnowledgeApiError } from "./types";
import type {
  CreateKnowledgeInput,
  KnowledgeItem,
  KnowledgeQueryParams,
} from "./types";

/**
 * Temporary server-side service boundary until the authenticated Knowledge API
 * is wired.
 *
 * The signature already mirrors
 * `GET /workspaces/{workspaceId}/knowledge?page=&limit=&search=&type=&status=`
 * while returning an empty collection. This keeps the list page and the Agent
 * Knowledge step in their designed empty state without falling back to mock
 * records.
 */
export async function getWorkspaceKnowledge(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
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
 * Knowledge API client is in place.
 */
export async function createWorkspaceKnowledge(
  workspaceId: string,
  input: CreateKnowledgeInput,
): Promise<KnowledgeItem> {
  void workspaceId;
  void input;

  throwNotConnected();
}

/**
 * Retry processing a failed knowledge source.
 *
 * TODO: Replace with POST /knowledge/{sourceId}/retry.
 */
export async function retryKnowledgeProcessing(
  workspaceId: string,
  itemId: number,
): Promise<KnowledgeItem> {
  void workspaceId;
  void itemId;

  throwNotConnected();
}

/**
 * Remove a knowledge source from a workspace.
 *
 * TODO: Replace with DELETE /knowledge/{sourceId}.
 */
export async function deleteWorkspaceKnowledge(
  workspaceId: string,
  itemId: number,
): Promise<void> {
  void workspaceId;
  void itemId;

  throwNotConnected();
}
