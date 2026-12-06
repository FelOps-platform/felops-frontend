import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import {
  agentListResponseSchema,
  agentNameAvailabilityResponseSchema,
} from "./schema";
import type { CreateAgentInput, PaginatedAgents } from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

const AGENTS_PAGE_LIMIT = 20;

export async function getAgents(
  workspaceId: string,
  page: number = 1,
  search: string = "",
): Promise<PaginatedAgents> {
  if (!API_URL) {
    throw new Error("Agents service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const query = new URLSearchParams({
    page: String(page),
    limit: String(AGENTS_PAGE_LIMIT),
  });

  const trimmedSearch = search.trim();

  if (trimmedSearch) {
    query.set("search", trimmedSearch);
  }

  const res = await fetch(
    `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/agents?${query.toString()}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error("Unable to load agents. Please try again.");
  }

  const parsed = agentListResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected agents response.");
  }

  return parsed.data;
}

export async function checkAgentNameAvailability(
  workspaceId: string,
  name: string,
): Promise<boolean> {
  if (!API_URL) {
    throw new Error("Agents service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const query = new URLSearchParams({ name: name.trim() });

  let res: Response;

  try {
    res = await fetch(
      `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/agents/name-availability?${query.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (res.status === 400 || res.status === 422) {
      throw new Error("Enter a valid agent name and try again.");
    }

    throw new Error(
      "Unable to verify the agent name. Please try again in a moment.",
    );
  }

  const parsed = agentNameAvailabilityResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected agent name availability response.");
  }

  return parsed.data.data.available;
}

interface AgentApiErrorDetail {
  field?: string;
  code?: string;
}

interface AgentApiErrorPayload {
  error?: {
    code?: string;
    details?: AgentApiErrorDetail[];
  };
}

function getCreateAgentErrorMessage(
  status: number,
  payload: AgentApiErrorPayload | null,
): string {
  const code = payload?.error?.code;
  const details = payload?.error?.details ?? [];
  const hasField = (fields: string[]) =>
    details.some(
      (detail) =>
        detail.field && fields.includes(detail.field.split(".")[0] ?? ""),
    );
  const hasInvalidAssignment = details.some(
    (detail) =>
      detail.code === "invalid_action" || detail.code === "invalid_source",
  );

  if (code === "DUPLICATE_NAME") {
    return "An agent with this name already exists in this workspace.";
  }

  if (code === "VALIDATION_ERROR") {
    if (hasInvalidAssignment || hasField(["actions", "sourceIds"])) {
      return "One or more selected Actions or Knowledge sources are invalid. Please review your selections and try again.";
    }

    if (hasField(["name", "instructions"])) {
      return "Please check the Agent name and instructions and try again.";
    }

    return "Some Agent details are invalid. Please review the form and try again.";
  }

  if (code === "NOT_FOUND") {
    return "This workspace could not be found. Please refresh the page and try again.";
  }

  if (code === "UNAUTHENTICATED" || status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 409) {
    return "An agent with this name already exists in this workspace.";
  }

  if (status === 413) {
    return "The request is too large. Please remove some selections and try again.";
  }

  if (status === 422) {
    return "Some selected Actions or Knowledge sources are invalid. Please review your selections and try again.";
  }

  if (status >= 500) {
    return "The server is unavailable right now. Please try again in a moment.";
  }

  return "Unable to create the agent. Please try again.";
}

export async function createAgent(
  workspaceId: string,
  input: CreateAgentInput,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Agents service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  let res: Response;

  try {
    res = await fetch(
      `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/agents`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: input.name,
          instructions: input.instructions,
          actions: input.actions,
          sourceIds: input.sourceIds,
        }),
        cache: "no-store",
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (res.ok) {
    return;
  }

  const payload = (await res
    .json()
    .catch(() => null)) as AgentApiErrorPayload | null;

  throw new Error(getCreateAgentErrorMessage(res.status, payload));
}
