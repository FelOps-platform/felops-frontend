import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import { actionsResponseSchema } from "./schema";
import type { ActionsQueryParams, ActionsResponse } from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

const ACTIONS_PAGE_LIMIT = 20;

export async function getWorkspaceActions(
  workspaceId: string,
  params: ActionsQueryParams = {},
): Promise<ActionsResponse> {
  if (!API_URL) {
    throw new Error("Actions service is not configured.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? ACTIONS_PAGE_LIMIT),
  });

  const search = params.search?.trim();

  if (search) {
    query.set("search", search);
  }

  if (params.integrationKey) {
    query.set("integration_key", params.integrationKey);
  }

  if (params.category) {
    query.set("category", params.category);
  }

  if (params.availability) {
    query.set("availability", params.availability);
  }

  if (params.sideEffect) {
    query.set("side_effect", params.sideEffect);
  }

  let res: Response;

  try {
    res = await fetch(
      `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/actions?${query.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Accept-Language": "en",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      },
    );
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

    if (res.status >= 500) {
      throw new Error(
        "The Actions service is unavailable right now. Please try again in a moment.",
      );
    }

    throw new Error("Unable to load Actions. Please try again.");
  }

  const parsed = actionsResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected Actions response.");
  }

  const { data, meta: responseMeta } = parsed.data;
  const page = responseMeta.page ?? params.page ?? 1;
  const limit = responseMeta.limit ?? params.limit ?? ACTIONS_PAGE_LIMIT;
  const total = responseMeta.total ?? data.items.length;
  const totalPages =
    responseMeta.totalPages ??
    (total > 0 ? Math.ceil(total / limit) : 0);

  return {
    data,
    meta: { page, limit, total, totalPages },
  };
}
