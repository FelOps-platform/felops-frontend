import 'server-only';

import { getAuthCookie } from '@/features/auth/session.server';
import { mapWorkspaceDtoToWorkspace } from './mappers';
import {
  workspaceListResponseSchema,
  workspaceResponseSchema,
} from './schema';
import {
  WorkspaceApiError,
  type CreateWorkspaceRequest,
  type Workspace,
  type WorkspaceErrorCode,
  type WorkspaceErrorPayload,
} from './types';

const WORKSPACES_API_PATH = '/api/v1/workspaces';
const REQUEST_TIMEOUT_MS = 10_000;

function getWorkspacesApiBaseUrl(): string {
  const url =
    process.env.WORKSPACES_API_URL || process.env.NEXT_PUBLIC_API_URL || '';

  return url.replace(/\/+$/, '');
}

function mapWorkspaceErrorCode(
  code: string | undefined,
  status: number
): WorkspaceErrorCode {
  switch (code) {
    case 'DUPLICATE_NAME':
      return 'DUPLICATE_NAME';
    case 'NOT_FOUND':
      return 'NOT_FOUND';
    case 'FORBIDDEN':
      return 'FORBIDDEN';
    case 'UNAUTHENTICATED':
    case 'SESSION_EXPIRED':
      return 'UNAUTHENTICATED';
    case 'WORKSPACE_LIMIT_REACHED':
      return 'WORKSPACE_LIMIT_REACHED';
    case 'VALIDATION_ERROR':
      return 'VALIDATION_ERROR';
    default:
      if (status === 401) return 'UNAUTHENTICATED';
      if (status === 403) return 'FORBIDDEN';
      if (status === 404) return 'NOT_FOUND';
      if (status === 422) return 'VALIDATION_ERROR';
      return 'UNKNOWN';
  }
}

async function getAccessToken(): Promise<string> {
  const token = (await getAuthCookie())?.trim();

  if (!token) {
    throw new WorkspaceApiError(
      'Your session has expired. Please sign in again.',
      'UNAUTHENTICATED',
      401
    );
  }

  return token;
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

  const token = await getAccessToken();
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...options,
      headers,
    });
  } catch (err: unknown) {
    throw new WorkspaceApiError(
      'Unable to reach workspace service.',
      'NETWORK',
      0,
      err
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | (TResponse & WorkspaceErrorPayload)
    | null;

  if (!response.ok) {
    throw new WorkspaceApiError(
      'Workspace request failed.',
      mapWorkspaceErrorCode(payload?.error?.code, response.status),
      response.status
    );
  }

  return payload as TResponse;
}

/**
 * Retrieve all workspaces owned by the authenticated user.
 * The user identity is derived from the httpOnly session cookie, never from
 * a caller-supplied identifier.
 */
export async function getUserWorkspaces(): Promise<Workspace[]> {
  const payload = await requestWorkspaces<unknown>(WORKSPACES_API_PATH);
  const parsed = workspaceListResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new WorkspaceApiError(
      'Unexpected workspace response.',
      'UNKNOWN',
      502,
      parsed.error
    );
  }

  return parsed.data.data.map(mapWorkspaceDtoToWorkspace);
}

/**
 * Retrieve a single owned workspace by ID.
 */
export async function getWorkspaceById(
  workspaceId: string
): Promise<Workspace> {
  const payload = await requestWorkspaces<unknown>(
    `${WORKSPACES_API_PATH}/${encodeURIComponent(workspaceId)}`
  );
  const parsed = workspaceResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new WorkspaceApiError(
      'Unexpected workspace response.',
      'UNKNOWN',
      502,
      parsed.error
    );
  }

  return mapWorkspaceDtoToWorkspace(parsed.data.data);
}

/**
 * Create a workspace owned by the authenticated user.
 */
export async function createWorkspace(
  payload: CreateWorkspaceRequest
): Promise<Workspace> {
  const response = await requestWorkspaces<unknown>(WORKSPACES_API_PATH, {
    method: 'POST',
    body: JSON.stringify({ name: payload.name }),
  });
  const parsed = workspaceResponseSchema.safeParse(response);

  if (!parsed.success) {
    throw new WorkspaceApiError(
      'Unexpected workspace response.',
      'UNKNOWN',
      502,
      parsed.error
    );
  }

  return mapWorkspaceDtoToWorkspace(parsed.data.data);
}
