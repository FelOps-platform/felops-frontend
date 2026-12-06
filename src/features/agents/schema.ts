import { z } from "zod";

// ---------------------------------------------------------------------------
// 1. Zod Schemas
// ---------------------------------------------------------------------------

export const AGENT_NAME_TAKEN_MESSAGE = "This agent name is already taken.";

export const agentFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a name for this Agent."),
  instructions: z.string().trim().min(1, "Instructions cannot be empty."),
  actionIds: z.array(z.string()),
  knowledgeIds: z.array(z.string()),
});

export type AgentFormData = z.infer<typeof agentFormSchema>;

// ---------------------------------------------------------------------------
// 2. Step Definitions
// ---------------------------------------------------------------------------

export interface StepConfig {
  id: number;
  title: string;
  description: string;
  fields?: (keyof AgentFormData)[];
}

export const STEPS: StepConfig[] = [
  {
    id: 1,
    title: "Basic information",
    description: "Name and instructions",
    fields: ["name", "instructions"],
  },
  {
    id: 2,
    title: "Assign Actions",
    description: "Choose Workspace Actions",
  },
  {
    id: 3,
    title: "Configure Knowledge",
    description: "Assign shared or private sources",
  },
  {
    id: 4,
    title: "Review & save",
    description: "Confirm configuration",
  },
];

// ---------------------------------------------------------------------------
// 3. API Schemas
// ---------------------------------------------------------------------------

export const agentDtoSchema = z
  .object({
    id: z.coerce.number().int().positive(),
    name: z.string().min(1),
    instructionSummary: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
    assignedActionsCount: z.coerce
      .number()
      .int()
      .nonnegative()
      .default(0),
    createdAt: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
    updatedAt: z
      .string()
      .nullish()
      .transform((value) => value ?? ""),
  })
  .passthrough();

export const agentNameAvailabilityResponseSchema = z.object({
  data: z.object({
    available: z.boolean(),
  }),
});

export const agentListResponseSchema = z.object({
  data: z.array(agentDtoSchema),
  meta: z.object({
    page: z.coerce.number().int().positive(),
    limit: z.coerce.number().int().positive(),
    total: z.coerce.number().int().nonnegative(),
    totalPages: z.coerce.number().int().nonnegative(),
  }),
});
