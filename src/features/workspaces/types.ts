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

export type WorkspaceActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
