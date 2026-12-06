export type IntegrationStatus = "Read" | "Write" | "Disconnected";

export interface WorkspaceAction {
  id: string;
  name: string;
  description: string;
  isAvailable: boolean;
  requiresApproval: boolean;
  integrationName?: string;
  integrationStatus?: IntegrationStatus;
}

export interface Agent {
  id: number;
  name: string;
  instructionSummary: string;
  assignedActionsCount: number;
  createdAt: string;
  updatedAt: string;
}

export type AgentStatusFilter = "all" | "configured" | "draft";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedAgents {
  data: Agent[];
  meta: PaginationMeta;
}

export interface CreateAgentActionInput {
  toolKey: string;
  requiresApproval: boolean;
}

export interface CreateAgentInput {
  name: string;
  instructions: string;
  actions: CreateAgentActionInput[];
  sourceIds: number[];
}

export type AgentActionResult =
  | { ok: true }
  | { ok: false; error: string };

export type AgentNameAvailabilityResult =
  | { ok: true; available: boolean }
  | { ok: false; error: string };
