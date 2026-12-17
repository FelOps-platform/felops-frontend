import Link from "next/link";
import {
  ArrowRight,
  Ban,
  CircleCheck,
  Cloud,
  Database,
  Layers,
  ListChecks,
  Mail,
  Plug,
  ShieldCheck,
  TriangleAlert,
  Workflow,
  Zap,
} from "lucide-react";
import { getWorkspaceActions } from "@/features/integrations-and-actions/service";
import { getWorkspacePath } from "@/features/workspaces/constants";

interface IntegrationsAndActionsPageProps {
  params: Promise<{ workspaceId: string }>;
}

export default async function IntegrationsAndActionsPage({
  params,
}: IntegrationsAndActionsPageProps) {
  const { workspaceId } = await params;
  const workspacePath = getWorkspacePath(workspaceId);
  const actionsStats = await getWorkspaceActions(workspaceId, {
    page: 1,
    limit: 1,
  })
    .then((result) => result.data.stats)
    .catch(() => null);

  return (
    <div className="flex min-h-[calc(100vh-200px)] max-w-6xl flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-secondary-50/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-secondary-50">
            Integrations & Actions
          </h1>
          <p className="text-xs sm:text-sm text-secondary-100 mt-1 max-w-xl">
            Connect external services and manage the Actions your Agents can use
            across this Workspace.
          </p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 content-center gap-12 md:grid-cols-2">
        <Link
          href={`${workspacePath}/integrations-and-actions/integrations`}
          className="group relative isolate flex min-h-[450px] flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-6 transition-all hover:border-neutral-300 hover:bg-gradient-to-br hover:from-neutral-50 hover:via-white hover:to-secondary-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:p-8 cursor-pointer"
        >
          <div
            className="pointer-events-none absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-secondary-500/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />

          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-secondary-500 text-secondary-50 shadow-sm">
                  <Plug className="h-8 w-8" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
                  Integrations
                </h2>
              </div>

              <div
                className="hidden shrink-0 items-center gap-2 sm:flex"
                aria-hidden="true"
              >
                <span className="flex h-9 w-9 -translate-y-1 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <Cloud className="h-4 w-4" />
                </span>
                <span className="flex h-9 w-9 -translate-y-0.5 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <Database className="h-4 w-4" />
                </span>
                <span className="flex h-9 w-9 -translate-y-0.5 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <Mail className="h-4 w-4" />
                </span>
              </div>
            </div>

            <p className="text-neutral-600">
              Connect external tools and services so your Agents can work with
              the systems your team relies on.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white/70 p-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-500/10 text-secondary-600">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  5
                </p>
                <p className="text-xs text-neutral-500">Total</p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-right-500/10 text-right-800">
                <CircleCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  3
                </p>
                <p className="text-xs text-neutral-500">Connected</p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary2-500/10 text-secondary2-800">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  1
                </p>
                <p className="text-xs text-neutral-500">Issues</p>
              </div>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-secondary-500/30 px-4 py-2 text-xs font-semibold text-secondary-600 transition-colors group-hover:bg-secondary-500/5 sm:text-sm">
            <span>Open Integrations</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>

        <Link
          href={`${workspacePath}/integrations-and-actions/actions`}
          className="group relative isolate flex min-h-[450px] flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-6 transition-all hover:border-neutral-300 hover:bg-gradient-to-br hover:from-neutral-50 hover:via-white hover:to-secondary-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 sm:p-8 cursor-pointer"
        >
          <div
            className="pointer-events-none absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-secondary-500/10 opacity-0 blur-3xl transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />

          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-secondary-500 text-secondary-50 shadow-sm">
                  <Zap className="h-8 w-8" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
                  Actions
                </h2>
              </div>

              <div
                className="hidden shrink-0 items-center gap-2 sm:flex"
                aria-hidden="true"
              >
                <span className="flex h-9 w-9 -translate-y-1 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="flex h-10 w-10 translate-y-1 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <Workflow className="h-5 w-5" />
                </span>
                <span className="flex h-9 w-9 -translate-y-0.5 items-center justify-center rounded-xl border border-secondary-500/15 bg-secondary-500/10 text-secondary-600">
                  <ListChecks className="h-4 w-4" />
                </span>
              </div>
            </div>

            <p className=" text-neutral-600">
              Review and manage the Workspace Actions your Agents can request to
              carry out governed tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white/70 p-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-500/10 text-secondary-600">
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  {actionsStats?.total ?? 0}
                </p>
                <p className="text-xs text-neutral-500">Total</p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-right-500/10 text-right-800">
                <CircleCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  {actionsStats?.enabled ?? 0}
                </p>
                <p className="text-xs text-neutral-500">Enabled</p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary2-500/10 text-secondary2-800">
                <Ban className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-neutral-900 sm:text-2xl">
                  {actionsStats?.disabled ?? 0}
                </p>
                <p className="text-xs text-neutral-500">Disabled</p>
              </div>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-secondary-500/30 px-4 py-2 text-xs font-semibold text-secondary-600 transition-colors group-hover:bg-secondary-500/5 sm:text-sm">
            <span>Open Actions</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>
    </div>
  );
}
