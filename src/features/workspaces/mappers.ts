import { ApiError } from '@/lib/api/errors';
import {
  WorkspaceApiError,
  type Workspace,
  type WorkspaceDto,
  type WorkspaceErrorCode,
  type WorkspaceRole,
} from './types';

const WORKSPACE_ERROR_MESSAGES: Record<WorkspaceErrorCode, string> = {
  DUPLICATE_NAME:
    'A workspace with this name already exists. Please choose a different name.',
  NOT_FOUND: 'This workspace could not be found.',
  FORBIDDEN: 'You do not have permission to access this workspace.',
  UNAUTHENTICATED: 'Your session has expired. Please sign in again.',
  WORKSPACE_LIMIT_REACHED:
    'You have reached the maximum of 10 owned workspaces.',
  VALIDATION_ERROR: 'Please check the workspace details and try again.',
  NETWORK:
    'Unable to reach the workspace service. Please check your connection and try again.',
  UNKNOWN: 'Something went wrong while loading workspaces. Please try again.',
};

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

/**
 * Maps WorkspaceApiError, ApiError, and unknown thrown values into safe, sanitized UI copy.
 */
export function mapWorkspaceError(error: unknown): string {
  if (error instanceof WorkspaceApiError) {
    return (
      WORKSPACE_ERROR_MESSAGES[error.code] ?? WORKSPACE_ERROR_MESSAGES.UNKNOWN
    );
  }

  if (error instanceof ApiError) {
    if (error.status === 401) return WORKSPACE_ERROR_MESSAGES.UNAUTHENTICATED;
    if (error.status === 403) return WORKSPACE_ERROR_MESSAGES.FORBIDDEN;
    if (error.status === 404) return WORKSPACE_ERROR_MESSAGES.NOT_FOUND;
    if (error.status === 409) return WORKSPACE_ERROR_MESSAGES.DUPLICATE_NAME;
    if (error.status === 422) return WORKSPACE_ERROR_MESSAGES.VALIDATION_ERROR;
    if (error.status === 0 || error.status >= 500) {
      return WORKSPACE_ERROR_MESSAGES.NETWORK;
    }
    return WORKSPACE_ERROR_MESSAGES.UNKNOWN;
  }

  if (error instanceof Error) {
    const lower = error.message.toLowerCase();
    if (
      lower.includes('fetch') ||
      lower.includes('network') ||
      lower.includes('timeout')
    ) {
      return WORKSPACE_ERROR_MESSAGES.NETWORK;
    }
    return WORKSPACE_ERROR_MESSAGES.UNKNOWN;
  }

  return WORKSPACE_ERROR_MESSAGES.UNKNOWN;
}
