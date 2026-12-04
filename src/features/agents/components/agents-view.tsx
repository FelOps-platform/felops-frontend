import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";
import type { Agent, PaginationMeta } from "../types";
import { AgentsTable } from "./agents-table";
import { AgentsEmptyState } from "./agents-empty-state";

interface AgentsViewProps {
  workspaceId: string;
  agents: Agent[];
  meta: PaginationMeta;
}

export function AgentsView({ workspaceId, agents, meta }: AgentsViewProps) {
  const workspacePath = getWorkspacePath(workspaceId);
  const hasAgents = agents.length > 0;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-secondary-50/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-secondary-50">
            Agents
          </h1>
          <p className="text-xs sm:text-sm text-secondary-100 mt-1 max-w-xl">
            Configure Agents with clear instructions and approved Workspace
            Actions.
          </p>
        </div>

        <Link
          href={`${workspacePath}/agents/new`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-500 hover:bg-secondary-600 text-secondary-50 font-semibold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] cursor-pointer self-start sm:self-auto shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Agent</span>
        </Link>
      </div>

      {!hasAgents && meta.page === 1 ? (
        <AgentsEmptyState workspaceId={workspaceId} />
      ) : null}

      {hasAgents ? (
        <AgentsTable agents={agents} workspaceId={workspaceId} />
      ) : null}

      {meta.totalPages > 1 ? (
        <nav
          aria-label="Agents pagination"
          className="flex items-center justify-between gap-3 border-t border-secondary-50/10 pt-5"
        >
          {meta.page > 1 ? (
            <Link
              href={`?page=${meta.page - 1}`}
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/10 px-4 py-2 text-xs font-semibold text-neutral-500 opacity-60"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </span>
          )}

          <span className="text-xs text-neutral-400">
            Page {meta.page} of {meta.totalPages}
          </span>

          {meta.page < meta.totalPages ? (
            <Link
              href={`?page=${meta.page + 1}`}
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/10 px-4 py-2 text-xs font-semibold text-neutral-500 opacity-60"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
