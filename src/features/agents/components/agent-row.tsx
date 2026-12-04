import Link from "next/link";
import { Bot, ChevronRight } from "lucide-react";

import { getWorkspacePath } from "@/features/workspaces/constants";
import {
  getMockAgentConfigurationStatus,
  type AgentConfigurationStatus,
} from "../configuration";
import type { Agent } from "../types";

function ConfigurationBadge({ status }: { status: AgentConfigurationStatus }) {
  const isConfigured = status === "Configured";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        isConfigured
          ? "border-right-500/20 bg-right-400 text-right-950"
          : "border-secondary2-500/20 bg-secondary2-500/10 text-secondary2-400"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          isConfigured ? "bg-right-950" : "bg-secondary2-400"
        }`}
      />
      {status}
    </span>
  );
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
  const configuration = getMockAgentConfigurationStatus(agent);
  const actionsLabel = `${agent.assignedActionsCount} ${
    agent.assignedActionsCount === 1 ? "Action" : "Actions"
  }`;

  return (
    <Link
      href={`${workspacePath}/agents/${agent.id}`}
      className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-secondary-50/[0.04] focus:outline-none focus-visible:bg-secondary-50/[0.06] md:grid md:grid-cols-[minmax(0,2.5fr)_minmax(0,1fr)_minmax(0,1fr)_2.5rem] md:items-center md:gap-4"
    >
      <div className="flex items-center justify-between gap-3 md:contents">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-secondary-950 bg-secondary-950 text-secondary-50">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-secondary-950">
              {agent.name}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-secondary-500">
              {description}
            </p>
          </div>
        </div>

        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-neutral-500 md:hidden"
        />
      </div>

      <div className="flex items-center gap-4 pl-[3.25rem] md:contents md:pl-0">
        <span className="inline-flex items-center text-xs text-secondary-500">
          {actionsLabel}
        </span>

        <span className="flex">
          <ConfigurationBadge status={configuration} />
        </span>
      </div>

      <ChevronRight
        aria-hidden="true"
        className="hidden h-8 w-8 justify-self-end text-secondary-900  md:block"
      />
    </Link>
  );
}
