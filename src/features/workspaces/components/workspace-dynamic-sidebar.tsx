"use client";

import { usePathname } from "next/navigation";
import { AgentSidebar } from "@/features/agents/components";
import { WORKSPACE_BASE_PATH } from "../constants";
import { WorkspaceSidebar } from "./workspace-sidebar";

export function WorkspaceDynamicSidebar({
  workspaceId,
  workspaceName,
}: {
  workspaceId: string;
  workspaceName?: string;
}) {
  const pathname = usePathname();

  // Match /w/[workspaceId]/agents/[agentId] (or /w/[workspaceId]/agents/[agentId]/...)
  // Exclude /w/[workspaceId]/agents or /w/[workspaceId]/agents/new
  const escapedWorkspaceId = workspaceId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const agentMatch = pathname.match(
    new RegExp(
      `^${WORKSPACE_BASE_PATH}/${escapedWorkspaceId}/agents/([^/]+)(?:/.*)?$`,
    ),
  );

  const potentialAgentId = agentMatch ? agentMatch[1] : null;
  const isAgentDetail = Boolean(
    potentialAgentId && potentialAgentId !== "new",
  );

  if (isAgentDetail && potentialAgentId) {
    return <AgentSidebar workspaceId={workspaceId} agentId={potentialAgentId} />;
  }

  return (
    <WorkspaceSidebar
      workspaceId={workspaceId}
      workspaceName={workspaceName}
    />
  );
}
