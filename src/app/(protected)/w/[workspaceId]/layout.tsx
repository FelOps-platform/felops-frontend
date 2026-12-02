import { notFound } from 'next/navigation';
import { getWorkspaceById } from '@/features/workspaces/service';
import { AppFrame } from './_components/app-frame';
import { WorkspaceDynamicSidebar } from './_components/workspace-dynamic-sidebar';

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
