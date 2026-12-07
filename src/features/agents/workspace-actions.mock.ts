import type { WorkspaceAction } from "./types";

// Temporary mock until the workspace actions API is available.
export const MOCK_WORKSPACE_ACTIONS: WorkspaceAction[] = [
  {
    id: "act_slack_notify",
    name: "Send Slack Notification",
    description:
      "Send alert messages or direct updates to designated Slack channels.",
    isAvailable: true,
    requiresApproval: false,
    integrationName: "Slack",
    integrationStatus: "Write",
  },
  {
    id: "act_hubspot_lead",
    name: "Create or Update CRM Lead",
    description:
      "Sync leads, update lifecycle stages, and log contact activity in HubSpot.",
    isAvailable: true,
    requiresApproval: true,
    integrationName: "CRM Core",
    integrationStatus: "Write",
  },
  {
    id: "act_github_dispatch",
    name: "Dispatch GitHub Workflow",
    description:
      "Trigger CI/CD pipelines, release automations, or incident rollback dispatches.",
    isAvailable: false,
    requiresApproval: false,
    integrationName: "GitHub",
    integrationStatus: "Disconnected",
  },
  {
    id: "act_linear_issue",
    name: "File Linear Ticket",
    description:
      "Automatically create tracked bug reports and feature tasks with priority tags.",
    isAvailable: true,
    requiresApproval: true,
    integrationName: "Linear",
    integrationStatus: "Write",
  },
  {
    id: "act_stripe_invoice",
    name: "Draft Stripe Customer Invoice",
    description:
      "Create draft invoices and send payment links for approved customer orders.",
    isAvailable: true,
    requiresApproval: false,
    integrationName: "Ledger Cloud",
    integrationStatus: "Write",
  },
  {
    id: "act_crm_lookup",
    name: "Look Up CRM Contact",
    description:
      "Search CRM records and retrieve contact details, owners, and lifecycle data.",
    isAvailable: true,
    requiresApproval: false,
    integrationName: "CRM Core",
    integrationStatus: "Read",
  },
  {
    id: "act_ledger_balance",
    name: "Read Ledger Balance",
    description:
      "Retrieve customer balances and transaction history from the general ledger.",
    isAvailable: false,
    requiresApproval: false,
    integrationName: "Ledger Cloud",
    integrationStatus: "Read",
  },
];

export async function getWorkspaceActions(
  workspaceId: string,
): Promise<WorkspaceAction[]> {
  void workspaceId;
  // TODO: Fetch workspace actions from API
  return MOCK_WORKSPACE_ACTIONS;
  // return [];
}
