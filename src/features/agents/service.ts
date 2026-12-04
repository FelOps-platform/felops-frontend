import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import { agentListResponseSchema } from "./schema";
import type { PaginatedAgents } from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

const AGENTS_PAGE_LIMIT = 20;

export async function getAgents(
  workspaceId: string,
  page: number = 1,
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
