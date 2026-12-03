import { Suspense } from "react";
import { AgentsView } from "@/features/agents/components";

async function AgentsContent({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return <AgentsView workspaceId={workspaceId} />;
}

export default function AgentsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  return (
    <Suspense fallback={<div className="space-y-6 max-w-6xl animate-pulse" />}>
      <AgentsContent params={params} />
    </Suspense>
  );
}
