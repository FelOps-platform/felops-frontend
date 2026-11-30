import { ApiError } from '@/lib/api/errors';

/**
 * Display-oriented workspace role. The backend currently returns only
 * `owner`; additional roles are reserved for future membership support.
 */
export type WorkspaceRole = 'Owner' | 'Admin' | 'Member';

/**
 * Domain model consumed by workspace UI.
 * Mirrors the fields returned by `GET /api/v1/workspaces`.
 */
export interface Workspace {
  id: number;
  name: string;
  role: WorkspaceRole;
  agentsCount: number;
  createdAt: string;
}

/**
 * Exact workspace payload returned by the backend API.
 * Keep in sync with the OpenAPI `Workspace` schema.
 */
export interface WorkspaceDto {
  id: number;
  name: string;
  role: string;
  agentsCount: number;
  createdAt: string;
}

export interface WorkspaceListResponse {
  data: WorkspaceDto[];
}

export interface WorkspaceResponse {
  data: WorkspaceDto;
}

export interface WorkspaceErrorPayload {
  error?: {
    code?: string;
    details?: unknown[];
  };
}

export interface CreateWorkspaceRequest {
  name: string;
}

export type WorkspaceErrorCode =
  | 'DUPLICATE_NAME'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'UNAUTHENTICATED'
  | 'WORKSPACE_LIMIT_REACHED'
  | 'VALIDATION_ERROR'
  | 'NETWORK'
  | 'UNKNOWN';

export interface WorkspaceActionError {
  code: WorkspaceErrorCode;
  message: string;
  status: number;
}

export type WorkspaceActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: WorkspaceActionError };

export class WorkspaceApiError extends ApiError<WorkspaceErrorCode> {
  constructor(
    message: string,
    code: WorkspaceErrorCode,
    status: number,
    cause?: unknown
  ) {
    super(message, code, status, cause);
    this.name = 'WorkspaceApiError';
    Object.setPrototypeOf(this, WorkspaceApiError.prototype);
  }
}
