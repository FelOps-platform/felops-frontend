import "server-only";

import { getAuthCookie } from "@/features/auth/session.server";
import {
  actionDetailsResponseSchema,
  actionsResponseSchema,
} from "./schema";
import type {
  ActionDetails,
  ActionsQueryParams,
  ActionsResponse,
} from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.WORKSPACES_API_URL ||
  ""
).replace(/\/+$/, "");

const ACTIONS_PAGE_LIMIT = 20;

// TEMPORARY MOCK: remove this flag and MOCK_WORKSPACE_ACTIONS_RESPONSE once the workspace has Actions data.
const USE_MOCK_WORKSPACE_ACTIONS: boolean = true;

const MOCK_WORKSPACE_ACTIONS_RESPONSE: ActionsResponse = {
  data: {
    catalogVersion: 1,
    stats: {
      total: 6,
      enabled: 3,
      disabled: 2,
      unavailable: 1,
    },
    items: [
      {
        toolKey: "shopify.create_draft_order",
        integrationKey: "shopify",
        name: "Create Draft Order",
        shortDescription:
          "Create a draft order for a customer and prepare it for checkout.",
        integrationName: "Shopify",
        category: "ecommerce",
        sideEffect: "write",
        availability: "enabled",
        assignedAgentsCount: 2,
      },
      {
        toolKey: "slack.send_channel_message",
        integrationKey: "slack",
        name: "Send Channel Message",
        shortDescription:
          "Post an update or alert to a selected Slack channel.",
        integrationName: "Slack",
        category: "messaging",
        sideEffect: "write",
        availability: "enabled",
        assignedAgentsCount: 3,
      },
      {
        toolKey: "salesforce.lookup_account",
        integrationKey: "salesforce",
        name: "Look Up Account",
        shortDescription:
          "Retrieve account details, owners, and recent activity from Salesforce.",
        integrationName: "Salesforce",
        category: "crm",
        sideEffect: "read",
        availability: "enabled",
        assignedAgentsCount: 1,
      },
      {
        toolKey: "gmail.draft_email_reply",
        integrationKey: "gmail",
        name: "Draft Email Reply",
        shortDescription:
          "Prepare a reply draft in Gmail for review before sending.",
        integrationName: "Gmail",
        category: "productivity",
        sideEffect: "write",
        availability: "disabled",
        assignedAgentsCount: 0,
      },
      {
        toolKey: "shopify.read_product_inventory",
        integrationKey: "shopify",
        name: "Read Product Inventory",
        shortDescription:
          "Check stock levels and inventory updates across product variants.",
        integrationName: "Shopify",
        category: "ecommerce",
        sideEffect: "read",
        availability: "disabled",
        assignedAgentsCount: 2,
      },
      {
        toolKey: "slack.list_workspace_channels",
        integrationKey: "slack",
        name: "List Workspace Channels",
        shortDescription:
          "List the public channels available in the connected Slack workspace.",
        integrationName: "Slack",
        category: "messaging",
        sideEffect: "read",
        availability: "unavailable",
        assignedAgentsCount: 1,
      },
    ],
  },
  meta: {
    page: 1,
    limit: 20,
    total: 6,
    totalPages: 1,
  },
};

// TEMPORARY MOCK — remove after backend has data
const MOCK_WORKSPACE_ACTION_DETAILS: ActionDetails = {
  toolKey: "shopify__get_order",
  integrationKey: "shopify",
  name: "Retrieve Order",
  shortDescription: "Look up a customer order status and line items.",
  integrationName: "Shopify",
  category: "ecommerce",
  sideEffect: "read",
  availability: "enabled",
  enabled: true,
  catalogVersion: 1,
  assignedAgents: [
    { id: 12, name: "Customer Support", requiresApproval: false },
    { id: 18, name: "Sales Assistant", requiresApproval: true },
  ],
};

export async function getWorkspaceActions(
  workspaceId: string,
  params: ActionsQueryParams = {},
): Promise<ActionsResponse> {
  if (USE_MOCK_WORKSPACE_ACTIONS) {
    return MOCK_WORKSPACE_ACTIONS_RESPONSE;
  }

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
    responseMeta.totalPages ?? (total > 0 ? Math.ceil(total / limit) : 0);

  return {
    data,
    meta: { page, limit, total, totalPages },
  };
}

export async function getWorkspaceActionDetails(
  workspaceId: string,
  toolKey: string,
): Promise<ActionDetails> {
  if (!API_URL) {
    throw new Error("Actions service is not configured.");
  }

  const normalizedToolKey = toolKey.trim();

  if (!normalizedToolKey) {
    throw new Error("Action tool key is required.");
  }

  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  let res: Response;

  try {
    res = await fetch(
      `${API_URL}/api/v1/workspaces/${encodeURIComponent(workspaceId)}/actions/${encodeURIComponent(normalizedToolKey)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Accept-Language": "en",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      },
    );
  } catch {
    // TEMPORARY MOCK — remove after backend has data
    return MOCK_WORKSPACE_ACTION_DETAILS;
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (res.status === 404) {
      // TEMPORARY MOCK — remove after backend has data
      return MOCK_WORKSPACE_ACTION_DETAILS;
    }

    if (res.status === 422) {
      throw new Error(
        "This Action could not be loaded. Please refresh the page and try again.",
      );
    }

    if (res.status >= 500) {
      throw new Error(
        "The Actions service is unavailable right now. Please try again in a moment.",
      );
    }

    throw new Error("Unable to load the Action details. Please try again.");
  }

  const parsed = actionDetailsResponseSchema.safeParse(
    await res.json().catch(() => null),
  );

  if (!parsed.success) {
    throw new Error("Unexpected Action details response.");
  }

  return parsed.data.data;
}
