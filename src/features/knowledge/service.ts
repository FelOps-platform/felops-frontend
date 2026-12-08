import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import {
  knowledgeDetailResponseSchema,
  knowledgeItemResponseSchema,
  knowledgeListResponseSchema,
} from "./schema";
import type {
  CreateKnowledgeInput,
  KnowledgeItem,
  KnowledgeItemDetail,
  KnowledgeQueryParams,
  PaginatedKnowledge,
} from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

const KNOWLEDGE_PAGE_LIMIT = 20;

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

interface KnowledgeRequestInit extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
}

/** Authenticated fetch against the Knowledge API with a shared error surface. */
async function knowledgeFetch(
  workspaceId: string,
  path = "",
  init: KnowledgeRequestInit = {},
): Promise<Response> {
  if (!API_URL) {
    throw new Error("Knowledge service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const { headers, ...rest } = init;

  try {
    return await fetch(`${getKnowledgeUrl(workspaceId)}${path}`, {
      ...rest,
      headers: { Authorization: `Bearer ${token}`, ...headers },
      cache: "no-store",
      signal: rest.signal ?? AbortSignal.timeout(30_000),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new Error("The request took too long. Please try again.");
    }

    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }
}

export async function getWorkspaceKnowledge(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
): Promise<PaginatedKnowledge> {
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

  const res = await knowledgeFetch(workspaceId, `?${query.toString()}`);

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

export async function getWorkspaceKnowledgeDetail(
  workspaceId: string,
  sourceId: number,
): Promise<KnowledgeItemDetail> {
  const res = await knowledgeFetch(
    workspaceId,
    `/${encodeURIComponent(String(sourceId))}`,
  );

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (res.status === 404) {
      throw new Error(
        "This knowledge source could not be found. It may have been removed.",
      );
    }

    throw new Error(
      "Unable to load the knowledge source details. Please try again.",
    );
  }

  const parsed = knowledgeDetailResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected knowledge response.");
  }

  return parsed.data.data;
}

interface KnowledgeApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ resource?: string }> | { resource?: string };
  };
}

function getKnowledgeMutationErrorMessage(
  status: number,
  payload: KnowledgeApiErrorPayload | null,
  fallback: string,
  options: { sourceNotFailed?: boolean } = {},
): string {
  const code = payload?.error?.code;
  const details = payload?.error?.details;
  const resource = Array.isArray(details)
    ? details.find((detail) => detail?.resource)?.resource
    : details?.resource;

  if (status === 401 || code === "UNAUTHENTICATED") {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 404 || code === "NOT_FOUND") {
    return resource === "knowledge_source"
      ? "This knowledge source could not be found. It may have already been removed."
      : "This workspace could not be found. Please refresh the page and try again.";
  }

  if (
    options.sourceNotFailed &&
    (status === 409 || code === "SOURCE_NOT_FAILED")
  ) {
    return "This knowledge source is no longer in a failed state. Please refresh the page and try again.";
  }

  if (
    status === 502 ||
    status === 503 ||
    code === "UPSTREAM_UNAVAILABLE" ||
    code === "UPSTREAM_INVALID_RESPONSE"
  ) {
    return "The knowledge service is unavailable right now. Please try again in a moment.";
  }

  return fallback;
}

function getKnowledgeCreateErrorMessage(
  status: number,
  payload: KnowledgeApiErrorPayload | null,
): string {
  const code = payload?.error?.code;

  if (code === "DUPLICATE_SOURCE") {
    return "A knowledge source with this name or URL already exists in this workspace.";
  }

  if (
    status === 413 ||
    code === "FILE_TOO_LARGE" ||
    code === "PAYLOAD_TOO_LARGE"
  ) {
    return "The file is too large. Upload a file of 10MB or less.";
  }

  if (
    code === "INVALID_FILE_TYPE" ||
    code === "UNSUPPORTED_FILE_TYPE"
  ) {
    return "Unsupported file type. Upload a PDF, DOCX, or TXT file.";
  }

  if (
    status === 422 ||
    code === "VALIDATION_ERROR" ||
    code === "INVALID_SOURCE"
  ) {
    return "Please check the source details and try again.";
  }

  return getKnowledgeMutationErrorMessage(
    status,
    payload,
    "Unable to create the knowledge source. Please try again.",
  );
}

export async function deleteWorkspaceKnowledge(
  workspaceId: string,
  itemId: number,
): Promise<void> {
  const res = await knowledgeFetch(
    workspaceId,
    `/${encodeURIComponent(String(itemId))}`,
    { method: "DELETE" },
  );

  if (res.ok) {
    return;
  }

  const payload = (await res
    .json()
    .catch(() => null)) as KnowledgeApiErrorPayload | null;

  throw new Error(
    getKnowledgeMutationErrorMessage(
      res.status,
      payload,
      "Unable to remove the knowledge source. Please try again.",
    ),
  );
}

export async function retryKnowledgeProcessing(
  workspaceId: string,
  sourceId: number,
): Promise<KnowledgeItem> {
  const res = await knowledgeFetch(
    workspaceId,
    `/${encodeURIComponent(String(sourceId))}/retry`,
    { method: "POST" },
  );

  if (!res.ok) {
    const payload = (await res
      .json()
      .catch(() => null)) as KnowledgeApiErrorPayload | null;

    throw new Error(
      getKnowledgeMutationErrorMessage(
        res.status,
        payload,
        "Unable to retry processing. Please try again.",
        { sourceNotFailed: true },
      ),
    );
  }

  const parsed = knowledgeItemResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected knowledge response.");
  }

  return parsed.data.data;
}

export async function createWorkspaceKnowledge(
  workspaceId: string,
  input: CreateKnowledgeInput,
): Promise<KnowledgeItem> {
  const headers: Record<string, string> = {};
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

  const res = await knowledgeFetch(workspaceId, "", {
    method: "POST",
    headers,
    body,
  });

  if (!res.ok) {
    const payload = (await res
      .json()
      .catch(() => null)) as KnowledgeApiErrorPayload | null;

    throw new Error(getKnowledgeCreateErrorMessage(res.status, payload));
  }

  const parsed = knowledgeItemResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected knowledge response.");
  }

  return parsed.data.data;
}
