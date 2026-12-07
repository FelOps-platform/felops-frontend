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
 * `url`, `errorMessage`, and `assignedAgents` are only populated by the source
 * detail endpoint and stay optional until detail loading is wired.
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

export interface KnowledgeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: KnowledgeType;
  status?: KnowledgeAvailability;
}

export type CreateKnowledgeInput =
  | {
      kind: 'file';
      name: string;
      description?: string;
      file: File;
    }
  | {
      kind: 'website';
      name: string;
      description?: string;
      url: string;
    };

export type KnowledgeErrorCode =
  | 'DUPLICATE_SOURCE'
  | 'VALIDATION_ERROR'
  | 'PAYLOAD_TOO_LARGE'
  | 'UPSTREAM_UNAVAILABLE'
  | 'UPSTREAM_INVALID_RESPONSE'
  | 'SOURCE_NOT_FAILED'
  | 'NOT_FOUND';

export interface KnowledgeApiErrorDetails {
  sourceId?: number;
  name?: string;
  availability?: KnowledgeAvailability;
  service?: 'storage' | 'ai_service';
  [key: string]: unknown;
}

export class KnowledgeApiError extends Error {
  readonly code: KnowledgeErrorCode;
  readonly status: number;
  readonly details?: KnowledgeApiErrorDetails;

  constructor(
    message: string,
    code: KnowledgeErrorCode,
    status: number,
    details?: KnowledgeApiErrorDetails,
    cause?: unknown
  ) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = 'KnowledgeApiError';
    this.code = code;
    this.status = status;
    this.details = details;
    Object.setPrototypeOf(this, KnowledgeApiError.prototype);
  }
}

export type KnowledgeActionResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: string;
      code?: KnowledgeErrorCode;
      details?: KnowledgeApiErrorDetails;
    };
