import type { Metadata } from "next";
import { CreateWorkspaceForm } from "./_components/create-workspace-form";

export const metadata: Metadata = {
  title: "Create Workspace | FelOps",
  description: "Create a new FelOps workspace to manage your AI agents.",
};

export default function NewWorkspacePage() {
  return <CreateWorkspaceForm userId="current" />;
}
