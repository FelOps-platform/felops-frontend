import { Bot, Plus } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { getWorkspacePath } from "@/features/workspaces/constants";

export function AgentsEmptyState({ workspaceId }: { workspaceId: string }) {
  const workspacePath = getWorkspacePath(workspaceId);

  return (
    <EmptyState
      icon={<Bot className="h-7 w-7" aria-hidden="true" />}
      title="Create your first Agent"
      description="Agents use the Actions available in your Workspace to carry out governed business tasks."
      primaryAction={{
        label: "Create Agent",
        href: `${workspacePath}/agents/new`,
        icon: <Plus className="h-4 w-4" aria-hidden="true" />,
      }}
      secondaryAction={{
        label: "Review Workspace Actions",
        href: `${workspacePath}/integrations-and-actions`,
      }}
    />
  );
}
