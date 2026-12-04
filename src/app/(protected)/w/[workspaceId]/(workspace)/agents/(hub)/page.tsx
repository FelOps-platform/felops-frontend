import { Suspense } from "react";
import { AgentsView } from "@/features/agents/components";
import { getAgents } from "@/features/agents/service";
import type { AgentStatusFilter } from "@/features/agents/types";

interface AgentsPageProps {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{
    page?: string | string[];
    q?: string | string[];
    status?: string | string[];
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

function parseStatus(value?: string | string[]): AgentStatusFilter {
  const raw = getParam(value);

  return raw === "configured" || raw === "draft" ? raw : "all";
}

async function AgentsContent({ params, searchParams }: AgentsPageProps) {
  const { workspaceId } = await params;
  const { page, q, status } = await searchParams;
  const currentPage = parsePage(page);
  const search = parseSearch(q);
  const statusFilter = parseStatus(status);
  const { data, meta } = await getAgents(workspaceId, currentPage, search);

  return (
    <AgentsView
      workspaceId={workspaceId}
      agents={data}
      meta={meta}
      search={search}
      status={statusFilter}
    />
  );
}

export default function AgentsPage({
  params,
  searchParams,
}: AgentsPageProps) {
  return (
    <Suspense fallback={<div className="space-y-6 max-w-6xl animate-pulse" />}>
      <AgentsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
