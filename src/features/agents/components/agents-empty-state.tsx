import Link from "next/link";
import { Bot, Plus } from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";

export function AgentsEmptyState({ workspaceId }: { workspaceId: string }) {
  const workspacePath = getWorkspacePath(workspaceId);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center sm:p-12">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-secondary-500 shadow-xs">
        <Bot className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-bold tracking-tight text-neutral-900">
        Create your first Agent
      </h2>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-600 sm:text-sm">
        Agents use the Actions available in your Workspace to carry out governed
        business tasks.
      </p>

      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
        <Link
          href={`${workspacePath}/agents/new`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-secondary-500 px-4 py-2.5 text-xs font-semibold text-secondary-50 transition-colors hover:bg-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Agent</span>
        </Link>

        <Link
          href={`${workspacePath}/integrations`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-2.5 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:w-auto"
        >
          <span>Review Workspace Actions</span>
        </Link>
      </div>
    </div>
  );
}
