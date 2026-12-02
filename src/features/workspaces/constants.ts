export const WORKSPACES_API_PATH = "/api/v1/workspaces";
export const WORKSPACES_PATH = "/workspaces";
export const NEW_WORKSPACE_PATH = `${WORKSPACES_PATH}/new`;
export const WORKSPACE_BASE_PATH = "/w";

export function getWorkspacePath(workspaceId: string | number): string {
  return `${WORKSPACE_BASE_PATH}/${workspaceId}`;
}
