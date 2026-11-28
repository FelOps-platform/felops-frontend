import {
  WorkspaceApiError,
  type CreateWorkspaceRequest,
  type Workspace,
  type WorkspaceErrorCode,
} from './types';

interface WorkspaceApiErrorPayload {
  code?: WorkspaceErrorCode;
  message?: string;
}

function getWorkspacesApiBaseUrl(): string {
  const url =
    typeof window === 'undefined'
      ? process.env.WORKSPACES_API_URL || process.env.NEXT_PUBLIC_API_URL
      : process.env.NEXT_PUBLIC_API_URL;

  return (url ?? '').replace(/\/+$/, '');
}

async function requestWorkspaces<TResponse>(
  endpoint: string,
  options: RequestInit = {}
): Promise<TResponse> {
  const baseUrl = getWorkspacesApiBaseUrl();
  if (!baseUrl) {
    throw new WorkspaceApiError(
      'Workspaces backend URL is not configured.',
      'NETWORK',
      503
    );
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      cache: 'no-store',
      credentials: 'include',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });
  } catch (err: unknown) {
    throw new WorkspaceApiError(
      'Unable to reach workspace service.',
      'NETWORK',
      0,
      err
    );
  }

  let payload: (TResponse & WorkspaceApiErrorPayload) | null = null;
  try {
    payload = (await response.json()) as TResponse & WorkspaceApiErrorPayload;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new WorkspaceApiError(
      payload?.message || 'Workspace request failed.',
      payload?.code ?? 'UNKNOWN',
      response.status
    );
  }

  return payload as TResponse;
}

/**
 * Retrieve all workspaces accessible to the authenticated user.
 */
export async function getUserWorkspaces(userId: string): Promise<Workspace[]> {
  void userId;
  const data = await requestWorkspaces<{ workspaces: Workspace[] }>(
    '/workspaces',
    { method: 'GET' }
  );
  return data.workspaces;
}

/**
 * Retrieve a single workspace by ID, verifying membership on the backend.
 */
export async function getWorkspaceById(
  workspaceId: string,
  userId: string
): Promise<Workspace> {
  void userId;
  const data = await requestWorkspaces<{ workspace: Workspace }>(
    `/workspaces/${encodeURIComponent(workspaceId)}`,
    { method: 'GET' }
  );
  return data.workspace;
}

/**
 * Create a new workspace via the backend API.
 */
export async function createWorkspace(
  userId: string,
  payload: CreateWorkspaceRequest
): Promise<Workspace> {
  void userId;
  const data = await requestWorkspaces<{ workspace: Workspace }>(
    '/workspaces',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return data.workspace;
}
