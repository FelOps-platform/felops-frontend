import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common";
import { ActionsView } from "@/features/integrations-and-actions/components";
import {
  ACTION_AVAILABILITIES,
  ACTION_CATEGORIES,
  ACTION_SIDE_EFFECTS,
  DEFAULT_LIMIT,
  MAX_INTEGRATION_KEY_LENGTH,
  MAX_LIMIT,
  MAX_SEARCH_LENGTH,
} from "@/features/integrations-and-actions/constants";
import { getWorkspaceActions } from "@/features/integrations-and-actions/service";
import type {
  ActionAvailability,
  ActionCategory,
  ActionItem,
  ActionSideEffect,
  ActionsPaginationMeta,
  ActionsQueryParams,
  ActionsStats,
} from "@/features/integrations-and-actions/types";

interface ActionsPageProps {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DEFAULT_PAGE = 1;

function getParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(
  value: string | string[] | undefined,
  fallback: number,
): number {
  const parsed = Number(getParam(value));

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseLimit(value?: string | string[]): number {
  return Math.min(parsePositiveInt(value, DEFAULT_LIMIT), MAX_LIMIT);
}

function parseSearch(value?: string | string[]): string | undefined {
  const search = (getParam(value) ?? "").trim().slice(0, MAX_SEARCH_LENGTH);
  return search || undefined;
}

function parseIntegrationKey(
  value?: string | string[],
): string | undefined {
  const key = (getParam(value) ?? "")
    .trim()
    .slice(0, MAX_INTEGRATION_KEY_LENGTH);
  return key || undefined;
}

function parseCategory(
  value?: string | string[],
): ActionCategory | undefined {
  const category = getParam(value) as ActionCategory | undefined;

  return category && ACTION_CATEGORIES.includes(category)
    ? category
    : undefined;
}

function parseAvailability(
  value?: string | string[],
): ActionAvailability | undefined {
  const availability = getParam(value) as ActionAvailability | undefined;

  return availability && ACTION_AVAILABILITIES.includes(availability)
    ? availability
    : undefined;
}

function parseSideEffect(
  value?: string | string[],
): ActionSideEffect | undefined {
  const sideEffect = getParam(value) as ActionSideEffect | undefined;

  return sideEffect && ACTION_SIDE_EFFECTS.includes(sideEffect)
    ? sideEffect
    : undefined;
}

async function ActionsContent({ params, searchParams }: ActionsPageProps) {
  const { workspaceId } = await params;
  const search = await searchParams;

  const query: ActionsQueryParams = {
    page: parsePositiveInt(search.page, DEFAULT_PAGE),
    limit: parseLimit(search.limit),
    search: parseSearch(search.search),
    integrationKey: parseIntegrationKey(search.integration_key),
    category: parseCategory(search.category),
    availability: parseAvailability(search.availability),
    sideEffect: parseSideEffect(search.side_effect),
  };

  let items: ActionItem[] = [];
  let stats: ActionsStats = {
    total: 0,
    enabled: 0,
    disabled: 0,
    unavailable: 0,
  };
  let meta: ActionsPaginationMeta = {
    page: query.page ?? DEFAULT_PAGE,
    limit: query.limit ?? DEFAULT_LIMIT,
    total: 0,
    totalPages: 0,
  };
  let errorMessage: string | null = null;

  try {
    const result = await getWorkspaceActions(workspaceId, query);
    items = result.data.items;
    stats = result.data.stats;
    meta = result.meta;
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load Actions right now. Please try again.";
  }

  return (
    <ActionsView
      key={workspaceId}
      workspaceId={workspaceId}
      items={items}
      stats={stats}
      meta={meta}
      query={query}
      errorMessage={errorMessage}
    />
  );
}

export default function ActionsPage({ params, searchParams }: ActionsPageProps) {
  return (
    <Suspense fallback={<ListPageSkeleton showFilter />}>
      <ActionsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
