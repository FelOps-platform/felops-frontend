import type { Workspace, WorkspaceDto, WorkspaceRole } from './types';

export function normalizeWorkspaceRole(raw?: string | null): WorkspaceRole {
  const normalized = (raw ?? '').trim().toLowerCase();
  if (normalized === 'owner') return 'Owner';
  if (normalized === 'admin') return 'Admin';
  return 'Member';
}

export function getWorkspaceInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 3);

  return initials || 'WS';
}

export function mapWorkspaceDtoToWorkspace(dto: WorkspaceDto): Workspace {
  return {
    id: dto.id,
    name: dto.name.trim(),
    role: normalizeWorkspaceRole(dto.role),
    agentsCount: dto.agentsCount,
    createdAt: dto.createdAt,
  };
}
