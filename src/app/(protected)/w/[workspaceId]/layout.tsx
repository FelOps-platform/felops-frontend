import { notFound } from 'next/navigation';
import { AppFrame } from '@/components/layout';
import { WorkspaceDynamicSidebar } from '@/features/workspaces/components';
import { getWorkspaceById } from '@/features/workspaces/service';

export default async function WorkspaceUnifiedLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const workspace = await getWorkspaceById(workspaceId);

  if (!workspace) {
    notFound();
  }

  return (
    <AppFrame
      sidebar={
        <WorkspaceDynamicSidebar
          workspaceId={workspaceId}
          workspaceName={workspace.name}
        />
      }
    >
      {children}
    </AppFrame>
  );
}
