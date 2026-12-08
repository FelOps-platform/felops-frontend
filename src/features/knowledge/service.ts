import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import type {
  CreateKnowledgeInput,
  KnowledgeItem,
  KnowledgeQueryParams,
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

/** Temporary stub until the Knowledge list API is wired. */
export async function getWorkspaceKnowledge(
  workspaceId: string,
  params: KnowledgeQueryParams = {},
): Promise<KnowledgeItem[]> {
  void workspaceId;
  void params;

  return [];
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
