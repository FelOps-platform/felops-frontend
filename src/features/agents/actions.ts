"use server";

import {
  checkAgentNameAvailability as checkAgentNameAvailabilityRequest,
  createAgent as createAgentRequest,
} from "./service";
import type {
  AgentActionResult,
  AgentNameAvailabilityResult,
  CreateAgentInput,
} from "./types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function checkAgentNameAction(
  workspaceId: string,
  name: string,
): Promise<AgentNameAvailabilityResult> {
  try {
    const available = await checkAgentNameAvailabilityRequest(workspaceId, name);
    return { ok: true, available };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}

export async function createAgentAction(
  workspaceId: string,
  input: CreateAgentInput,
): Promise<AgentActionResult> {
  try {
    await createAgentRequest(workspaceId, input);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
