import { Suspense } from "react";
import { WizardPageSkeleton } from "@/components/common";
import { AgentStepperForm } from "@/features/agents/components";

async function NewAgentContent({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return <AgentStepperForm workspaceId={workspaceId} />;
}

export default function NewAgentPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  return (
    <Suspense fallback={<WizardPageSkeleton />}>
      <NewAgentContent params={params} />
    </Suspense>
  );
}
