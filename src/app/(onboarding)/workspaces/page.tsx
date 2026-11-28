import type { Metadata } from "next";
import { WorkspacesView } from "./_components/workspaces-view";

export const metadata: Metadata = {
  title: "Workspaces | FelOps",
  description: "Select a FelOps workspace or create a new one.",
};

export default function WorkspacesPage() {
  return <WorkspacesView userId="current" />;
}
