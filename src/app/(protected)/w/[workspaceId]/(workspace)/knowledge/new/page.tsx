import { Suspense } from "react";
import { WizardPageSkeleton } from "@/components/common";
import { AddKnowledgeForm } from "@/features/knowledge/components";

interface NewKnowledgePageProps {
  params: Promise<{ workspaceId: string }>;
}

async function NewKnowledgeContent({ params }: NewKnowledgePageProps) {
  const { workspaceId } = await params;
  return <AddKnowledgeForm key={workspaceId} workspaceId={workspaceId} />;
}

export default function NewKnowledgePage({ params }: NewKnowledgePageProps) {
  return (
    <Suspense fallback={<WizardPageSkeleton orientation="horizontal" />}>
      <NewKnowledgeContent params={params} />
    </Suspense>
  );
}
