"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronRight,
  Plus,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/common";
import { SignOutButton } from "@/features/auth/components";
import { getWorkspaceInitials, type Workspace } from "@/features/workspaces";
import {
  getWorkspacePath,
  NEW_WORKSPACE_PATH,
} from "@/features/workspaces/constants";
import { getWorkspacesAction } from "@/features/workspaces/actions";

export function WorkspacesView() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadWorkspaces = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);

    try {
      const result = await getWorkspacesAction();

      if (result.ok) {
        setWorkspaces(result.data);
      } else {
        setIsError(true);
        setErrorMessage(result.error);
      }
    } catch {
      setIsError(true);
      setErrorMessage("Something went wrong while loading workspaces.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    getWorkspacesAction()
      .then((result) => {
        if (ignore) return;

        if (result.ok) {
          setWorkspaces(result.data);
          setIsError(false);
        } else {
          setIsError(true);
          setErrorMessage(result.error);
        }

        setIsLoading(false);
      })
      .catch(() => {
        if (ignore) return;

        setIsError(true);
        setErrorMessage("Something went wrong while loading workspaces.");
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="w-full">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-secondary-50">
            Workspaces
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Select a workspace to continue or create a new one
          </p>
        </div>
        <SignOutButton />
      </div>

      {/* State 1: Loading Skeleton */}
      {isLoading ? (
        <div aria-label="Loading workspaces" className="space-y-2.5">
          {[0, 1, 2].map((row) => (
            <Skeleton
              key={row}
              tone="dark"
              className="h-16 w-full border border-secondary-50/10"
            />
          ))}
          <Skeleton tone="dark" className="mt-4 h-12 w-full" />
        </div>
      ) : null}

      {/* State 2: Error State with Retry */}
      {!isLoading && isError ? (
        <ErrorState
          title="Unable to Load Workspaces"
          description={
            errorMessage ||
            "An unexpected error occurred while loading your workspaces."
          }
          onRetry={() => void loadWorkspaces()}
        />
      ) : null}

      {/* State 3: Empty State */}
      {!isLoading && !isError && workspaces.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-7 w-7" aria-hidden="true" />}
          title="No Workspaces Yet"
          description="Create your first workspace to start configuring AI agents and connecting knowledge sources."
          primaryAction={{
            label: "Create Your First Workspace",
            onClick: () => router.push(NEW_WORKSPACE_PATH),
            icon: <Plus className="h-4 w-4" aria-hidden="true" />,
          }}
        />
      ) : null}

      {/* State 4: Success State */}
      {!isLoading && !isError && workspaces.length > 0 ? (
        <div className="space-y-4">
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {workspaces.map((ws) => (
              <Link
                key={ws.id}
                href={getWorkspacePath(ws.id)}
                className="group flex items-center justify-between p-3.5 rounded-xl bg-secondary-50 border border-secondary-50/20 hover:border-secondary-50 hover:bg-secondary-950 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-secondary-950 border border-secondary-950 flex items-center justify-center text-secondary-50 font-bold text-xs tracking-tight shrink-0 select-none">
                    {getWorkspaceInitials(ws.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-secondary-950 group-hover:text-neutral-50 transition-colors truncate">
                      {ws.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-secondary-700 group-hover:text-neutral-300 transition-colors mt-0.5">
                      <span className="flex items-center gap-1">
                        {ws.agentsCount}{" "}
                        {ws.agentsCount === 1 ? "Agent" : "Agents"}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span>{ws.role}</span>
                    </div>
                  </div>
                </div>

                <ChevronRight
                  className="w-7 h-7 text-secondary-950 group-hover:text-secondary-50 group-hover:translate-x-0.5 transition-all shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>

          <Link
            href={NEW_WORKSPACE_PATH}
            className="w-full mt-2 py-3.5 px-4 rounded-xl bg-secondary-500 text-secondary-50 font-bold text-sm hover:bg-secondary-600 transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            <span>Create Workspace</span>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
