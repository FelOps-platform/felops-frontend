import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common";
import { KnowledgeView } from "@/features/knowledge/components";
import { getWorkspaceKnowledge } from "@/features/knowledge/service";
import type {
  KnowledgeAvailability,
  KnowledgeItem,
  KnowledgeQueryParams,
  KnowledgeType,
  PaginationMeta,
} from "@/features/knowledge/types";

interface KnowledgePageProps {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const MAX_SEARCH_LENGTH = 100;

const KNOWLEDGE_TYPES: KnowledgeType[] = ["pdf", "docx", "txt", "url"];
const KNOWLEDGE_AVAILABILITIES: KnowledgeAvailability[] = [
  "ready",
  "processing",
  "failed",
];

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

function parseType(value?: string | string[]): KnowledgeType | undefined {
  const type = getParam(value) as KnowledgeType | undefined;

  return type && KNOWLEDGE_TYPES.includes(type) ? type : undefined;
}

function parseStatus(
  value?: string | string[],
): KnowledgeAvailability | undefined {
  const status = getParam(value) as KnowledgeAvailability | undefined;

  return status && KNOWLEDGE_AVAILABILITIES.includes(status)
    ? status
    : undefined;
}

async function KnowledgeContent({ params, searchParams }: KnowledgePageProps) {
  const { workspaceId } = await params;
  const search = await searchParams;

  const query: KnowledgeQueryParams = {
    page: parsePositiveInt(search.page, DEFAULT_PAGE),
    limit: parseLimit(search.limit),
    search: parseSearch(search.search),
    type: parseType(search.type),
    status: parseStatus(search.status),
  };

  let items: KnowledgeItem[] = [];
  let meta: PaginationMeta = {
    page: query.page ?? DEFAULT_PAGE,
    limit: query.limit ?? DEFAULT_LIMIT,
    total: 0,
    totalPages: 0,
  };
  let errorMessage: string | null = null;

  try {
    const result = await getWorkspaceKnowledge(workspaceId, query);
    items = result.data;
    meta = result.meta;
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load Knowledge sources right now. Please try again.";
  }

  return (
    <KnowledgeView
      workspaceId={workspaceId}
      data={items}
      meta={meta}
      query={query}
      errorMessage={errorMessage}
    />
  );
}

export default function KnowledgePage({
  params,
  searchParams,
}: KnowledgePageProps) {
  return (
    <Suspense fallback={<ListPageSkeleton showFilter />}>
      <KnowledgeContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
