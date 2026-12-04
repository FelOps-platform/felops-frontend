import Link from "next/link";
import { Bot, Plus } from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";

export function AgentsEmptyState({ workspaceId }: { workspaceId: string }) {
  const workspacePath = getWorkspacePath(workspaceId);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-secondary-50/10 bg-neutral-950/30 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-secondary-500/20 bg-secondary-500/10 text-secondary-300">
        <Bot className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-secondary-50">
        Create your first Agent
      </h2>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-400">
        Agents use the Actions available in your Workspace to carry out governed
        business tasks.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
        <Link
          href={`${workspacePath}/agents/new`}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-secondary-500 px-4 py-2.5 text-xs font-semibold text-secondary-50 transition-colors hover:bg-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Agent</span>
        </Link>

        <Link
          href={`${workspacePath}/integrations`}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2.5 text-xs font-semibold text-secondary-50 transition-colors hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
        >
          <span>Review Workspace Actions</span>
        </Link>
      </div>
    </div>
  );
}
