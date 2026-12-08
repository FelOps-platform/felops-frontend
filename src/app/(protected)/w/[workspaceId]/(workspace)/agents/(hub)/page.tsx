import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common";
import { AgentsView } from "@/features/agents/components";
import { getAgents } from "@/features/agents/service";
import type { Agent, PaginationMeta } from "@/features/agents/types";

interface AgentsPageProps {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{
    page?: string | string[];
    q?: string | string[];
  }>;
}

const MAX_SEARCH_LENGTH = 100;

function getParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value?: string | string[]): number {
  const parsed = Number(getParam(value));

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function parseSearch(value?: string | string[]): string {
  return (getParam(value) ?? "").trim().slice(0, MAX_SEARCH_LENGTH);
}

async function AgentsContent({ params, searchParams }: AgentsPageProps) {
  const { workspaceId } = await params;
  const { page, q } = await searchParams;
  const currentPage = parsePage(page);
  const search = parseSearch(q);

  let agents: Agent[] = [];
  let meta: PaginationMeta = {
    page: currentPage,
    limit: 0,
    total: 0,
    totalPages: 0,
  };
  let errorMessage: string | null = null;

  try {
    const result = await getAgents(workspaceId, currentPage, search);
    agents = result.data;
    meta = result.meta;
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load Agents right now. Please try again.";
  }

  return (
    <AgentsView
      workspaceId={workspaceId}
      agents={agents}
      meta={meta}
      search={search}
      errorMessage={errorMessage}
    />
  );
}

export default function AgentsPage({
  params,
  searchParams,
}: AgentsPageProps) {
  return (
    <Suspense fallback={<ListPageSkeleton />}>
      <AgentsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
