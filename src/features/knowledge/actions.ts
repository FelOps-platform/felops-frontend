"use server";

import {
  createWorkspaceKnowledge,
  deleteWorkspaceKnowledge,
  getWorkspaceKnowledge,
} from "./service";
import type {
  CreateKnowledgeInput,
  KnowledgeActionResult,
  KnowledgeItem,
  KnowledgeQueryParams,
} from "./types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function getKnowledgeAction(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
): Promise<KnowledgeActionResult<KnowledgeItem[]>> {
  try {
    const { data } = await getWorkspaceKnowledge(workspaceId, params);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}

export async function createKnowledgeAction(
  workspaceId: string,
  input: CreateKnowledgeInput,
): Promise<KnowledgeActionResult<KnowledgeItem>> {
  try {
    const data = await createWorkspaceKnowledge(workspaceId, input);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}

export async function retryKnowledgeAction(
  workspaceId: string,
  itemId: number,
): Promise<KnowledgeActionResult<KnowledgeItem>> {
  void workspaceId;
  void itemId;

  return {
    ok: false,
    error: "Retrying knowledge sources is not available yet.",
  };
}

export async function deleteKnowledgeAction(
  workspaceId: string,
  itemId: number,
): Promise<KnowledgeActionResult<null>> {
  try {
    await deleteWorkspaceKnowledge(workspaceId, itemId);
    return { ok: true, data: null };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
