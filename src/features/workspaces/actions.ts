'use server';

import { mapWorkspaceError } from './mappers';
import {
  createWorkspace as createWorkspaceRequest,
  getWorkspaceById as getWorkspaceByIdRequest,
  getUserWorkspaces as getUserWorkspacesRequest,
} from './service';
import {
  WorkspaceApiError,
  type CreateWorkspaceRequest,
  type Workspace,
  type WorkspaceActionError,
  type WorkspaceActionResult,
} from './types';

function toErrorResult(error: unknown): {
  ok: false;
  error: WorkspaceActionError;
} {
  if (error instanceof WorkspaceApiError) {
    return {
      ok: false,
      error: {
        code: error.code,
        message: mapWorkspaceError(error),
        status: error.status,
      },
    };
  }

  return {
    ok: false,
    error: {
      code: 'UNKNOWN',
      message: mapWorkspaceError(error),
      status: 0,
    },
  };
}

export async function getUserWorkspacesAction(): Promise<
  WorkspaceActionResult<Workspace[]>
> {
  try {
    return { ok: true, data: await getUserWorkspacesRequest() };
  } catch (error: unknown) {
    return toErrorResult(error);
  }
}

export async function getWorkspaceByIdAction(
  workspaceId: string
): Promise<WorkspaceActionResult<Workspace>> {
  try {
    return { ok: true, data: await getWorkspaceByIdRequest(workspaceId) };
  } catch (error: unknown) {
    return toErrorResult(error);
  }
}

export async function createWorkspaceAction(
  payload: CreateWorkspaceRequest
): Promise<WorkspaceActionResult<Workspace>> {
  try {
    return { ok: true, data: await createWorkspaceRequest(payload) };
  } catch (error: unknown) {
    return toErrorResult(error);
  }
}
