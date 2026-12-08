"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AlertCircle, Building2, Check, ChevronDown, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/common";
import { getWorkspacesAction } from "../actions";
import { getWorkspacePath } from "../constants";
import { getWorkspaceInitials } from "../mappers";
import type { Workspace } from "../types";

export interface WorkspaceSwitcherProps {
  currentWorkspace: {
    id: string;
    name: string;
  };
}

export function WorkspaceSwitcher({
  currentWorkspace,
}: WorkspaceSwitcherProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadWorkspaces() {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getWorkspacesAction();

      if (result.ok) {
        setWorkspaces(result.data);
      } else {
        setError(result.error);
      }
    } catch {
      setError("Something went wrong while loading workspaces.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleToggle = () => {
    const nextOpen = !isOpen;

    setIsOpen(nextOpen);

    if (nextOpen && workspaces === null && !isLoading) {
      void loadWorkspaces();
    }
  };

  const handleSelect = (workspace: Workspace) => {
    setIsOpen(false);

    if (String(workspace.id) === currentWorkspace.id) return;

    router.push(getWorkspacePath(workspace.id));
  };

  const currentInitials = getWorkspaceInitials(currentWorkspace.name);

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "workspace-switcher-panel" : undefined}
        aria-label={`Switch workspace, current workspace is ${currentWorkspace.name}`}
        className="group flex w-full items-center justify-between gap-2 rounded-xl border border-secondary-50 bg-neutral-800 p-2.5 text-left transition-colors hover:border-secondary-50 hover:bg-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-secondary-50 bg-secondary-50 text-[14px] font-semibold text-secondary-950"
          >
            {currentInitials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="mt-0.5 block text-[12px] font-medium uppercase tracking-wider text-secondary-50">
              Workspace
            </span>
            <span
              className="block truncate text-xs  text-secondary-200"
              title={currentWorkspace.name}
            >
              {currentWorkspace.name}
            </span>
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-6 w-6 shrink-0 text-secondary-50 transition-transform duration-200 group-hover:text-secondary-50 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen ? (
        <>
          {createPortal(
            <div
              className="fixed inset-0 z-40"
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
            />,
            document.body,
          )}

          <div
            id="workspace-switcher-panel"
            className="absolute inset-x-0 top-full z-50 mt-2 rounded-xl border border-secondary-50 bg-neutral-800 p-1.5 shadow-2xl shadow-black/50"
          >
            <div className="px-2.5 py-1.5">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-neutral-100">
                Workspaces
              </span>
            </div>

            {isLoading ? (
              <div aria-label="Loading workspaces" className="space-y-1 p-1">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2"
                  >
                    <Skeleton tone="dark" className="h-7 w-7 shrink-0" />
                    <Skeleton tone="dark" className="h-3 flex-1" />
                  </div>
                ))}
              </div>
            ) : null}

            {!isLoading && error ? (
              <div
                role="alert"
                className="m-1 rounded-xl border border-wrong-500/30 bg-wrong-500/10 p-2.5"
              >
                <div className="flex items-start gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <AlertCircle aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-relaxed text-neutral-300">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadWorkspaces()}
                      className="mt-2 inline-flex items-center gap-1 rounded-xl bg-secondary-500 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
                    >
                      <RotateCw aria-hidden="true" className="h-3 w-3" />
                      <span>Retry</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {!isLoading && !error && workspaces?.length === 0 ? (
              <div className="flex flex-col items-center px-2.5 py-3 text-center">
                <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 text-white">
                  <Building2 aria-hidden="true" className="h-4 w-4" />
                </span>
                <p className="text-[11px] text-neutral-400">
                  No workspaces found.
                </p>
              </div>
            ) : null}

            {workspaces && workspaces.length > 0 ? (
              <div className="sidebar-scroll max-h-64 space-y-0.5 overflow-y-auto">
                {workspaces.map((workspace) => {
                  const isCurrent =
                    String(workspace.id) === currentWorkspace.id;

                  return (
                    <button
                      key={workspace.id}
                      type="button"
                      onClick={() => handleSelect(workspace)}
                      aria-current={isCurrent ? "true" : undefined}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 ${
                        isCurrent
                          ? "bg-secondary-500/20 text-secondary-50 ring-1 ring-inset ring-secondary-500/30"
                          : "text-neutral-400 hover:bg-neutral-800 hover:text-secondary-50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] transition-colors ${
                          isCurrent
                            ? " text-secondary-950  bg-secondary-50"
                            : "bg-neutral-800 text-neutral-400 group-hover:bg-neutral-700 group-hover:text-secondary-50"
                        }`}
                      >
                        {getWorkspaceInitials(workspace.name)}
                      </span>

                      <span
                        className="min-w-0 flex-1 truncate text-xs font-medium"
                        title={workspace.name}
                      >
                        {workspace.name}
                      </span>

                      {isCurrent ? (
                        <Check
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-secondary-400"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
