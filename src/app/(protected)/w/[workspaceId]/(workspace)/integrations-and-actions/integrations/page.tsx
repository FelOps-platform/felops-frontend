import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";

interface IntegrationsPageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function IntegrationsPage({
  params,
}: IntegrationsPageProps) {
  const { workspaceId } = await params;
  const workspacePath = getWorkspacePath(workspaceId);

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8 pb-5">
        <div className="flex items-center gap-3.5">
          <Link
            href={`${workspacePath}/integrations-and-actions`}
            className="w-10 h-10 rounded-xl bg-secondary-50 flex items-center justify-center text-secondary-950 hover:bg-secondary-900 hover:text-secondary-50 transition-all shadow-xs cursor-pointer"
            title="Back to Integrations & Actions"
            aria-label="Back to Integrations & Actions"
          >
            <ChevronLeft
              className="w-5 h-5"
              strokeWidth={5.5}
              aria-hidden="true"
            />
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-secondary-50 tracking-tight">
            Integrations
          </h1>
        </div>
      </div>
    </div>
  );
}
