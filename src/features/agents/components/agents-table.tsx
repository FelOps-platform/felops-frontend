import { AgentRow } from "./agent-row";
import type { Agent } from "../types";

export function AgentsTable({
  agents,
  workspaceId,
}: {
  agents: Agent[];
  workspaceId: string;
}) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
      <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] gap-4 border-b border-neutral-200 bg-secondary-50 px-4 py-3.5 text-sm font-medium text-neutral-700 md:grid">
        <span>Agent</span>
        <span>Assigned Actions</span>
        <span className="w-4" aria-hidden="true" />
      </div>

      <div className="divide-y divide-neutral-200">
        {agents.map((agent) => (
          <AgentRow key={agent.id} workspaceId={workspaceId} agent={agent} />
        ))}
      </div>
    </div>
  );
}
