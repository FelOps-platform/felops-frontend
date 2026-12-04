import { Suspense } from "react";
import { AgentsView } from "@/features/agents/components";
import { getAgents } from "@/features/agents/service";

interface AgentsPageProps {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

function parsePage(value?: string | string[]): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

async function AgentsContent({ params, searchParams }: AgentsPageProps) {
  const { workspaceId } = await params;
  const { page } = await searchParams;
  const currentPage = parsePage(page);
  const { data, meta } = await getAgents(workspaceId, currentPage);

  return <AgentsView workspaceId={workspaceId} agents={data} meta={meta} />;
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
