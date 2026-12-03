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
    <div className="w-full">
      <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr] gap-4 border-b border-secondary-50/10 pb-3 px-2 text-xs font-medium text-neutral-500">
        <span>Agent</span>
        <span>Assigned Actions</span>
        <span>Updated</span>
        <span></span> 
      </div>

      <div className="flex flex-col">
        {agents.map((agent) => (
          <AgentRow key={agent.id} workspaceId={workspaceId} agent={agent} />
        ))}
      </div>
    </div>
  );
}