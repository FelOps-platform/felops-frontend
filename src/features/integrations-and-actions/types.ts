export type ActionCategory =
  | "ecommerce"
  | "crm"
  | "messaging"
  | "accounting"
  | "support"
  | "productivity"
  | "general";

export type ActionAvailability = "enabled" | "disabled" | "unavailable";

export type ActionSideEffect = "read" | "write";

export interface ActionItem {
  toolKey: string;
  integrationKey: string;
  name: string;
  shortDescription: string;
  integrationName: string;
  category: ActionCategory;
  sideEffect: ActionSideEffect;
  availability: ActionAvailability;
  assignedAgentsCount: number;
}

export interface ActionAssignedAgent {
  id: number;
  name: string;
  requiresApproval: boolean;
}

export interface ActionDetails
  extends Omit<ActionItem, "assignedAgentsCount"> {
  enabled: boolean;
  catalogVersion: number;
  assignedAgents: ActionAssignedAgent[];
}

export interface ActionsStats {
  total: number;
  enabled: number;
  disabled: number;
  unavailable: number;
}

export interface ActionsPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ActionsCatalog {
  catalogVersion: number;
  stats: ActionsStats;
  items: ActionItem[];
}

export interface ActionsResponse {
  data: ActionsCatalog;
  meta: ActionsPaginationMeta;
}

export interface ActionsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  integrationKey?: string;
  category?: ActionCategory;
  availability?: ActionAvailability;
  sideEffect?: ActionSideEffect;
}

export type ActionsActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
