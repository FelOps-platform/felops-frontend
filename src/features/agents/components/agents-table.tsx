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
    <div className="w-full overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-100">
      <div className="hidden grid-cols-[minmax(0,2.5fr)_minmax(0,1fr)_minmax(0,1fr)_2.5rem] gap-4 border-b border-secondary-50 bg-secondary-50/[0.02] px-4 py-3 text-[13px] font-semibold uppercase tracking-wider text-neutral-700 md:grid">
        <span>Agent</span>
        <span>Assigned Actions</span>
        <span>Configuration</span>
        <span aria-hidden="true" />
      </div>

      <div className="divide-y divide-secondary-50/[0.06]">
        {agents.map((agent) => (
          <AgentRow key={agent.id} workspaceId={workspaceId} agent={agent} />
        ))}
      </div>
    </div>
  );
}
