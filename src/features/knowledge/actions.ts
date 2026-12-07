"use server";

import {
  createWorkspaceKnowledge,
  deleteWorkspaceKnowledge,
  getWorkspaceKnowledge,
  retryKnowledgeProcessing,
} from "./service";
import { KnowledgeApiError } from "./types";
import type {
  CreateKnowledgeInput,
  KnowledgeActionResult,
  KnowledgeApiErrorDetails,
  KnowledgeErrorCode,
  KnowledgeItem,
  KnowledgeQueryParams,
} from "./types";

interface KnowledgeActionFailure {
  ok: false;
  error: string;
  code?: KnowledgeErrorCode;
  details?: KnowledgeApiErrorDetails;
}

function getErrorResult(error: unknown): KnowledgeActionFailure {
  if (error instanceof KnowledgeApiError) {
    return {
      ok: false,
      error: error.message,
      code: error.code,
      details: error.details,
    };
  }

  return {
    ok: false,
    error:
      error instanceof Error && error.message
        ? error.message
        : "Something went wrong. Please try again.",
  };
}

export async function getKnowledgeAction(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
): Promise<KnowledgeActionResult<KnowledgeItem[]>> {
  try {
    const data = await getWorkspaceKnowledge(workspaceId, params);
    return { ok: true, data };
  } catch (error) {
    return getErrorResult(error);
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
    return getErrorResult(error);
  }
}

export async function retryKnowledgeAction(
  workspaceId: string,
  itemId: number,
): Promise<KnowledgeActionResult<KnowledgeItem>> {
  try {
    const data = await retryKnowledgeProcessing(workspaceId, itemId);
    return { ok: true, data };
  } catch (error) {
    return getErrorResult(error);
  }
}

export async function deleteKnowledgeAction(
  workspaceId: string,
  itemId: number,
): Promise<KnowledgeActionResult<null>> {
  try {
    await deleteWorkspaceKnowledge(workspaceId, itemId);
    return { ok: true, data: null };
  } catch (error) {
    return getErrorResult(error);
  }
}
