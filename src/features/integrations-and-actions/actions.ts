"use server";

import { getWorkspaceActionDetails } from "./service";
import type { ActionDetails, ActionsActionResult } from "./types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function getWorkspaceActionDetailsAction(
  workspaceId: string,
  toolKey: string,
): Promise<ActionsActionResult<ActionDetails>> {
  try {
    const data = await getWorkspaceActionDetails(workspaceId, toolKey);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
