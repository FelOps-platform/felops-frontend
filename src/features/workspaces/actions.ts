'use server';

import {
  createWorkspace as createWorkspaceRequest,
  getWorkspaces as getWorkspacesRequest,
} from './service';
import type { Workspace, WorkspaceActionResult } from './types';

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

export async function getWorkspacesAction(): Promise<
  WorkspaceActionResult<Workspace[]>
> {
  try {
    return { ok: true, data: await getWorkspacesRequest() };
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
}

export async function createWorkspaceAction(
  name: string
): Promise<WorkspaceActionResult<Workspace>> {
  try {
    return { ok: true, data: await createWorkspaceRequest(name) };
  } catch (error: unknown) {
    return { ok: false, error: getErrorMessage(error) };
  }
}
