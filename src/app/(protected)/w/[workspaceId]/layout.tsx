import { notFound } from 'next/navigation';
import { AppFrame } from '@/components/layout';
import { WorkspaceSidebar } from '@/features/workspaces/components';
import { getWorkspaceById } from '@/features/workspaces/service';

export const instant = false;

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
        <WorkspaceSidebar
          workspaceId={workspaceId}
          workspaceName={workspace.name}
        />
      }
    >
      {children}
    </AppFrame>
  );
}
