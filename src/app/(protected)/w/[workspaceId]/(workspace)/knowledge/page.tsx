import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common";
import { getKnowledgeAction } from "@/features/knowledge/actions";
import { KnowledgeView } from "@/features/knowledge/components";
import type {
  KnowledgeAvailability,
  KnowledgeItem,
  KnowledgeQueryParams,
  KnowledgeType,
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
  let errorMessage: string | null = null;

  const result = await getKnowledgeAction(workspaceId, query);

  if (result.ok) {
    items = result.data;
  } else {
    errorMessage = result.error;
  }

  return (
    <KnowledgeView
      workspaceId={workspaceId}
      initialItems={items}
      initialError={errorMessage}
      query={query}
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
