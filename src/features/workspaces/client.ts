import {
  createWorkspaceAction,
  getWorkspaceByIdAction,
  getUserWorkspacesAction,
} from './actions';
import {
  WorkspaceApiError,
  type CreateWorkspaceRequest,
  type Workspace,
  type WorkspaceActionResult,
} from './types';

function unwrap<T>(result: WorkspaceActionResult<T>): T {
  if (result.ok) {
    return result.data;
  }

  throw new WorkspaceApiError(
    result.error.message,
    result.error.code,
    result.error.status
  );
}

/**
 * Client-safe workspace operations.
 *
 * The optional `userId` parameters are retained for backwards compatibility
 * with existing callers. Identity is always derived on the server from the
 * httpOnly session cookie and never trusted from the browser.
 */
export async function getUserWorkspaces(
  userId?: string
): Promise<Workspace[]> {
  void userId;
  return unwrap(await getUserWorkspacesAction());
}

export async function getWorkspaceById(
  workspaceId: string,
  userId?: string
): Promise<Workspace> {
  void userId;
  return unwrap(await getWorkspaceByIdAction(workspaceId));
}

export async function createWorkspace(
  userId: string,
  payload: CreateWorkspaceRequest
): Promise<Workspace> {
  void userId;
  return unwrap(await createWorkspaceAction(payload));
}
