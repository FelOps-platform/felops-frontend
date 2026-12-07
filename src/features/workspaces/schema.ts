import { z } from 'zod';

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Workspace name must be at least 2 characters')
    .max(50, 'Workspace name cannot exceed 50 characters'),
});

export const updateWorkspaceSchema = createWorkspaceSchema.partial();

/**
 * Runtime shape of a workspace returned by the backend.
 * Keep in sync with the OpenAPI `Workspace` schema.
 */
export const workspaceDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  role: z.string().min(1),
  agentsCount: z.number().int().nonnegative(),
  createdAt: z.string().min(1),
});

export const workspaceListResponseSchema = z.object({
  data: z.array(workspaceDtoSchema),
});

export const workspaceResponseSchema = z.object({
  data: workspaceDtoSchema,
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
