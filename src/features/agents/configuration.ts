import type { Agent } from "./types";

export type AgentConfigurationStatus = "Configured" | "Draft";

/**
 * The Agents API does not expose a configuration status yet. Derive a stable
 * mock value from the agent id so the list badge and status filter can be
 * previewed until the backend returns the real field.
 */
export function getMockAgentConfigurationStatus(
  agent: Pick<Agent, "id">,
): AgentConfigurationStatus {
  return agent.id % 4 === 0 ? "Draft" : "Configured";
}
