import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import { knowledgeListResponseSchema } from "./schema";
import type {
  CreateKnowledgeInput,
  KnowledgeItem,
  KnowledgeQueryParams,
  PaginatedKnowledge,
} from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

function getKnowledgeUrl(workspaceId: string): string {
  return `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/knowledge`;
}

type FileKnowledgeType = "pdf" | "docx" | "txt";

function getFileKnowledgeType(file: File): FileKnowledgeType {
  const mimeType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
    return "pdf";
  }

  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.endsWith(".docx")
  ) {
    return "docx";
  }

  if (mimeType === "text/plain" || fileName.endsWith(".txt")) {
    return "txt";
  }

  throw new Error("Unsupported file type. Upload a PDF, DOCX, or TXT file.");
}

const KNOWLEDGE_PAGE_LIMIT = 20;

export async function getWorkspaceKnowledge(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
): Promise<PaginatedKnowledge> {
  if (!API_URL) {
    throw new Error("Knowledge service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? KNOWLEDGE_PAGE_LIMIT),
  });

  const search = params.search?.trim();

  if (search) {
    query.set("search", search);
  }

  if (params.type) {
    query.set("type", params.type);
  }

  if (params.status) {
    query.set("status", params.status);
  }

  let res: Response;

  try {
    res = await fetch(`${getKnowledgeUrl(workspaceId)}?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (res.status === 404) {
      throw new Error(
        "This workspace could not be found. Please refresh the page and try again.",
      );
    }

    if (res.status === 422) {
      throw new Error(
        "Some filters are invalid. Please reset them and try again.",
      );
    }

    throw new Error("Unable to load knowledge sources. Please try again.");
  }

  const parsed = knowledgeListResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected knowledge response.");
  }

  return parsed.data;
}

interface KnowledgeApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ resource?: string }>;
  };
}

function getDeleteKnowledgeErrorMessage(
  status: number,
  payload: KnowledgeApiErrorPayload | null,
): string {
  const code = payload?.error?.code;
  const resource = payload?.error?.details?.find((detail) => detail?.resource)
    ?.resource;

  if (status === 401 || code === "UNAUTHENTICATED") {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return resource === "knowledge_source"
      ? "This knowledge source could not be found. It may have already been removed."
      : "This workspace could not be found. Please refresh the page and try again.";
  }

  if (
    status === 502 ||
    status === 503 ||
    code === "UPSTREAM_UNAVAILABLE" ||
    code === "UPSTREAM_INVALID_RESPONSE"
  ) {
    return "The knowledge service is unavailable right now. Please try again in a moment.";
  }

  return "Unable to remove the knowledge source. Please try again.";
}

export async function deleteWorkspaceKnowledge(
  workspaceId: string,
  itemId: number,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Knowledge service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  let res: Response;

  try {
    res = await fetch(
      `${getKnowledgeUrl(workspaceId)}/${encodeURIComponent(String(itemId))}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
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
    .catch(() => null)) as KnowledgeApiErrorPayload | null;

  throw new Error(getDeleteKnowledgeErrorMessage(res.status, payload));
}

export async function createWorkspaceKnowledge(
  workspaceId: string,
  input: CreateKnowledgeInput,
): Promise<KnowledgeItem> {
  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  let body: BodyInit;

  if (input.type === "url") {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify({
      name: input.name,
      description: input.description,
      url: input.url,
      type: "url",
    });
  } else {
    const formData = new FormData();
    const description = input.description?.trim();

    formData.append("file", input.file);
    formData.append("name", input.name);

    if (description) {
      formData.append("description", description);
    }

    formData.append("type", getFileKnowledgeType(input.file));

    body = formData;
  }

  try {
    const res = await fetch(getKnowledgeUrl(workspaceId), {
      method: "POST",
      headers,
      body,
    });

    if (!res.ok) {
      // Read the backend error message when available.
      const errorData = await res.json().catch(() => null);

      const backendMessage =
        errorData?.error?.message ||
        errorData?.error?.code ||
        errorData?.message;

      throw new Error(backendMessage || "Failed to create knowledge source.");
    }

    // The API responds with 202 and returns the created item.
    const payload = (await res.json()) as { data: KnowledgeItem };
    return payload.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to create knowledge source.");
  }
}
