/** Source type returned by the Knowledge API. */
export type KnowledgeType = 'pdf' | 'docx' | 'txt' | 'url';

/** Async ingestion state returned by the Knowledge API. */
export type KnowledgeAvailability = 'ready' | 'processing' | 'failed';

export interface AssignedAgent {
  id: number;
  name: string;
}

/**
 * Knowledge source summary returned by
 * `GET /workspaces/{workspaceId}/knowledge`.
 *
 * `url`, `errorMessage`, and `assignedAgents` are not part of the list
 * response; they are only returned by the source detail endpoint.
 */
export interface KnowledgeItem {
  id: number;
  name: string;
  description: string | null;
  type: KnowledgeType;
  availability: KnowledgeAvailability;
  assignedAgentsCount: number;
  createdAt: string;
  updatedAt: string;
  url?: string | null;
  errorMessage?: string | null;
  assignedAgents?: AssignedAgent[];
}

/**
 * Full Knowledge source returned by
 * `GET /workspaces/{workspaceId}/knowledge/{sourceId}`.
 */
export interface KnowledgeItemDetail extends KnowledgeItem {
  url: string | null;
  errorMessage: string | null;
  assignedAgents: AssignedAgent[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedKnowledge {
  data: KnowledgeItem[];
  meta: PaginationMeta;
}

export interface KnowledgeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: KnowledgeType;
  status?: KnowledgeAvailability;
}

export type CreateKnowledgeInput =
  | {
      type: 'file';
      name: string;
      description?: string;
      file: File;
    }
  | {
      type: 'url';
      name: string;
      description?: string;
      url: string;
    };

export type KnowledgeActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
