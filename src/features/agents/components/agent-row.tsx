import Link from "next/link";
import { Bot, ChevronRight } from "lucide-react";

import { getWorkspacePath } from "@/features/workspaces/constants";
import type { Agent } from "../types";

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
  const actionsLabel = `${agent.assignedActionsCount} ${
    agent.assignedActionsCount === 1 ? "Action" : "Actions"
  }`;

  return (
    <Link
      href={`${workspacePath}/agents/${agent.id}`}
      className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-neutral-200/50 focus:outline-none focus-visible:bg-neutral-200/60 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] md:items-center md:gap-4"
    >
      <div className="flex items-center justify-between gap-3 md:contents">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-secondary-500/20 bg-secondary-500/10 text-secondary-500">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-secondary-950">
              {agent.name}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-neutral-500">
              {description}
            </p>
          </div>
        </div>

        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-neutral-500 md:hidden"
        />
      </div>

      <span className="pl-[3.25rem] text-xs text-neutral-600 md:pl-0">
        {actionsLabel}
      </span>

      <ChevronRight
        aria-hidden="true"
        className="hidden h-4 w-4 justify-self-end text-secondary-900  md:block"
        aria-label="Go to agent details"
        role="button"
        strokeWidth={4.5}
      />
    </Link>
  );
}
