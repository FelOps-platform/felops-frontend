import Link from "next/link";
import { ArrowUpRight, Bot } from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";
import type { Agent } from "../types";

function formatAgentDate(agent: Agent): string | null {
  const value = agent.updatedAt ?? agent.createdAt;
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function AgentRow({
  workspaceId,
  agent,
}: {
  workspaceId: string;
  agent: Agent;
}) {
  const workspacePath = getWorkspacePath(workspaceId);
  const description =
    agent.instructionSummary?.trim() || "No description provided.";
  const updatedAt = formatAgentDate(agent);

  return (
    <Link
      href={`${workspacePath}/agents/${agent.id}`}
      className="group grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr] items-center gap-4 border-b border-secondary-50/10 py-4 px-2 transition-colors hover:bg-neutral-900/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 md:rounded-none"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-500/15 text-secondary-300">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-secondary-50">
            {agent.name}
          </h2>
          <p className="line-clamp-1 text-xs text-neutral-400">{description}</p>
        </div>
      </div>

      <div className="text-xs text-neutral-300">
        <span>{agent.assignedActionsCount} Actions</span>
      </div>

      <div className="text-xs text-neutral-400">
        <span>{updatedAt ? `${updatedAt}` : "N/A"}</span>
      </div>

      <div className="flex justify-start md:justify-end">
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 text-neutral-500 transition-colors group-hover:text-secondary-50"
        />
      </div>
    </Link>
  );
}
