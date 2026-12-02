import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import { WORKSPACES_API_PATH } from "./constants";
import { mapWorkspaceDtoToWorkspace } from "./mappers";
import { workspaceListResponseSchema, workspaceResponseSchema } from "./schema";
import type { Workspace } from "./types";

const API_URL = (
  process.env.WORKSPACES_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/+$/, "");

export async function getWorkspaces(): Promise<Workspace[]> {
  if (!API_URL) {
    throw new Error("Workspaces service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const res = await fetch(`${API_URL}${WORKSPACES_API_PATH}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Unable to load workspaces. Please try again.");
  }

  const parsed = workspaceListResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected workspace response.");
  }

  return parsed.data.data.map(mapWorkspaceDtoToWorkspace);
}

export async function getWorkspaceById(
  workspaceId: string
): Promise<Workspace | null> {
  if (!API_URL) {
    throw new Error("Workspaces service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const res = await fetch(
    `${API_URL}${WORKSPACES_API_PATH}/${encodeURIComponent(workspaceId)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (res.status === 403 || res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error("Unable to load workspace. Please try again.");
  }

  const parsed = workspaceResponseSchema.safeParse(
    await res.json().catch(() => null)
  );

  if (!parsed.success) {
    throw new Error("Unexpected workspace response.");
  }

  return mapWorkspaceDtoToWorkspace(parsed.data.data);
}

export async function createWorkspace(name: string): Promise<Workspace> {
  if (!API_URL) {
    throw new Error("Workspaces service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const res = await fetch(`${API_URL}${WORKSPACES_API_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  if (!res.ok) {
    throw new Error(
      res.status === 409
        ? "You have reached the maximum limit of 10 workspaces."
        : "Unable to create workspace. Please try again.",
    );
  }

  const parsed = workspaceResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected workspace response.");
  }

  return mapWorkspaceDtoToWorkspace(parsed.data.data);
}
