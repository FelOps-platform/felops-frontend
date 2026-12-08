import { z } from 'zod';

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const fileSourceSchema = z.object({
  sourceType: z.literal('file'),
  file: z
    .custom<File>(
      (val) => typeof window !== 'undefined' && val instanceof File,
      'File is required'
    )
    .refine(
      (f) =>
        ALLOWED_MIME_TYPES.includes(f.type as (typeof ALLOWED_MIME_TYPES)[number]),
      'Supported file types: PDF, DOCX, TXT'
    )
    .refine((f) => f.size <= MAX_FILE_SIZE, 'File size must not exceed 10MB'),
  name: z
    .string()
    .trim()
    .min(1, 'Source name is required')
    .max(100, 'Name must be 100 characters or fewer'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be 500 characters or fewer')
    .optional(),
});

const websiteSourceSchema = z.object({
  sourceType: z.literal('website'),
  url: z
    .string()
    .trim()
    .min(1, 'Website URL is required')
    .transform(normalizeUrl)
    .pipe(
      z.string().url('Please enter a valid website URL (e.g. https://example.com)')
    ),
  name: z
    .string()
    .trim()
    .min(1, 'Source name is required')
    .max(100, 'Name must be 100 characters or fewer'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be 500 characters or fewer')
    .optional(),
});

export const addKnowledgeSchema = z.discriminatedUnion('sourceType', [
  fileSourceSchema,
  websiteSourceSchema,
]);

export const knowledgeTypeSchema = z.enum(['pdf', 'docx', 'txt', 'url']);

export const knowledgeAvailabilitySchema = z.enum([
  'ready',
  'processing',
  'failed',
]);

export const assignedAgentSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
});

/**
 * Shared shape of a Knowledge source returned by the API. The Agent wizard
 * stores the same items in its form state, so both features validate against
 * this single schema.
 */
export const knowledgeItemSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  description: z.string().nullable(),
  type: knowledgeTypeSchema,
  availability: knowledgeAvailabilitySchema,
  assignedAgentsCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
  url: z.string().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
  assignedAgents: z.array(assignedAgentSchema).optional(),
});

export const knowledgePaginationMetaSchema = z.object({
  page: z.coerce.number().int().positive(),
  limit: z.coerce.number().int().positive(),
  total: z.coerce.number().int().nonnegative(),
  totalPages: z.coerce.number().int().nonnegative(),
});

/** Response shape of `GET /workspaces/{workspaceId}/knowledge`. */
export const knowledgeListResponseSchema = z.object({
  data: z.array(knowledgeItemSchema),
  meta: knowledgePaginationMetaSchema,
});
