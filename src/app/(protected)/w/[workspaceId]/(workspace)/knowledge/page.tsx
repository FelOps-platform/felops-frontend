import { Suspense } from "react";
import { ListPageSkeleton } from "@/components/common";
import { KnowledgeView } from "@/features/knowledge/components";

interface KnowledgePageProps {
  params: Promise<{ workspaceId: string }>;
}

async function KnowledgeContent({ params }: KnowledgePageProps) {
  const { workspaceId } = await params;
  return <KnowledgeView workspaceId={workspaceId} />;
}

export default function KnowledgePage({ params }: KnowledgePageProps) {
  return (
    <Suspense fallback={<ListPageSkeleton showFilter />}>
      <KnowledgeContent params={params} />
    </Suspense>
  );
}
