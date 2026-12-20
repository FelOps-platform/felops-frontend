import { z } from "zod";

export const actionCategorySchema = z.enum([
  "ecommerce",
  "crm",
  "messaging",
  "accounting",
  "support",
  "productivity",
  "general",
]);

export const actionAvailabilitySchema = z.enum([
  "enabled",
  "disabled",
  "unavailable",
]);

export const actionSideEffectSchema = z.enum(["read", "write"]);

export const actionItemSchema = z
  .object({
    toolKey: z.string().min(1),
    integrationKey: z.string().min(1),
    name: z.string().min(1),
    shortDescription: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
    integrationName: z.string().min(1),
    category: actionCategorySchema,
    sideEffect: actionSideEffectSchema,
    availability: actionAvailabilitySchema,
    assignedAgentsCount: z.coerce
      .number()
      .int()
      .nonnegative()
      .default(0),
  })
  .passthrough();

export const actionsStatsSchema = z
  .object({
    total: z.coerce.number().int().nonnegative().default(0),
    enabled: z.coerce.number().int().nonnegative().default(0),
    disabled: z.coerce.number().int().nonnegative().default(0),
    unavailable: z.coerce.number().int().nonnegative().default(0),
  })
  .passthrough();

export const actionsMetaSchema = z
  .object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().optional(),
    total: z.coerce.number().int().nonnegative().optional(),
    totalPages: z.coerce.number().int().nonnegative().optional(),
  })
  .passthrough();

export const actionsDataSchema = z.object({
  catalogVersion: z.coerce.number().int().nonnegative().default(1),
  stats: actionsStatsSchema,
  items: z.array(actionItemSchema),
});

export const actionsResponseSchema = z.object({
  data: actionsDataSchema,
  meta: actionsMetaSchema,
});

export const actionAssignedAgentSchema = z
  .object({
    id: z.coerce.number().int().positive(),
    name: z.string().min(1),
    requiresApproval: z.boolean(),
  })
  .passthrough();

export const actionDetailsSchema = z
  .object({
    toolKey: z.string().min(1),
    integrationKey: z.string().min(1),
    name: z.string().min(1),
    shortDescription: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
    integrationName: z.string().min(1),
    category: actionCategorySchema,
    sideEffect: actionSideEffectSchema,
    availability: actionAvailabilitySchema,
    enabled: z.boolean(),
    catalogVersion: z.coerce.number().int().nonnegative().default(1),
    assignedAgents: z.array(actionAssignedAgentSchema).default([]),
  })
  .passthrough();

export const actionDetailsResponseSchema = z.object({
  data: actionDetailsSchema,
});
