"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  Search,
  SearchX,
  X,
} from "lucide-react";

import { getWorkspacePath } from "@/features/workspaces/constants";
import { getMockAgentConfigurationStatus } from "../configuration";
import type { Agent, AgentStatusFilter, PaginationMeta } from "../types";
import { AgentsEmptyState } from "./agents-empty-state";
import { AgentsTable } from "./agents-table";

interface AgentsViewProps {
  workspaceId: string;
  agents: Agent[];
  meta: PaginationMeta;
  search: string;
  status: AgentStatusFilter;
}

const STATUS_OPTIONS: ReadonlyArray<{
  value: AgentStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "configured", label: "Configured" },
  { value: "draft", label: "Draft" },
];

const SEARCH_DEBOUNCE_MS = 350;

function getStatusLabel(status: AgentStatusFilter): string {
  return (
    STATUS_OPTIONS.find((option) => option.value === status)?.label ??
    "All statuses"
  );
}

export function AgentsView({
  workspaceId,
  agents,
  meta,
  search,
  status,
}: AgentsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  const [searchInput, setSearchInput] = useState(search);
  const [statusFilter, setStatusFilter] = useState<AgentStatusFilter>(status);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);

  // Keep the local controls in sync when the URL changes (back/forward, clear).
  // This is React's recommended way to adjust state when a prop changes.
  const [syncedSearch, setSyncedSearch] = useState(search);
  const [syncedStatus, setSyncedStatus] = useState<AgentStatusFilter>(status);

  if (syncedSearch !== search) {
    setSyncedSearch(search);
    setSearchInput(search);
  }

  if (syncedStatus !== status) {
    setSyncedStatus(status);
    setStatusFilter(status);
  }

  const replaceParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(window.location.search);

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      const query = params.toString();
      const nextPath = query ? `${pathname}?${query}` : pathname;
      const currentPath = `${window.location.pathname}${window.location.search}`;

      if (currentPath === nextPath) return;

      router.replace(nextPath, { scroll: false });
    },
    [pathname, router],
  );

  // Debounce the search so typing does not trigger a request per keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed === search) return;

    const timer = window.setTimeout(() => {
      replaceParams({ q: trimmed || null, page: null });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, search, replaceParams]);

  useEffect(() => {
    if (!isStatusMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsStatusMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isStatusMenuOpen]);

  const submitSearch = () => {
    replaceParams({ q: searchInput.trim() || null, page: null });
  };

  const clearSearch = () => {
    setSearchInput("");
    replaceParams({ q: null, page: null });
  };

  const selectStatus = (value: AgentStatusFilter) => {
    setStatusFilter(value);
    setIsStatusMenuOpen(false);
    replaceParams({ status: value === "all" ? null : value, page: null });
  };

  const clearFilters = () => {
    setSearchInput("");
    setStatusFilter("all");
    replaceParams({ q: null, status: null, page: null });
  };

  // Configuration status is mocked until the API exposes it. Filtering it on
  // the current page is a temporary preview; the search above is API-backed.
  const visibleAgents = agents.filter((agent) => {
    if (statusFilter === "all") return true;

    return (
      getMockAgentConfigurationStatus(agent).toLowerCase() === statusFilter
    );
  });

  const hasActiveFilters =
    search.trim().length > 0 ||
    searchInput.trim().length > 0 ||
    statusFilter !== "all";

  const showFirstAgentEmptyState = !hasActiveFilters && meta.total === 0;
  const showFilteredEmptyState =
    hasActiveFilters && visibleAgents.length === 0;

  const pageHref = (page: number) => {
    const params = new URLSearchParams();

    if (search) params.set("q", search);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (page > 1) params.set("page", String(page));

    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-secondary-50/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-secondary-50">
            Agents
          </h1>
          <p className="text-xs sm:text-sm text-secondary-100 mt-1 max-w-xl">
            Configure Agents with clear instructions and approved Workspace
            Actions.
          </p>
        </div>

        <Link
          href={`${workspacePath}/agents/new`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-500 hover:bg-secondary-600 text-secondary-50 font-semibold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] cursor-pointer self-start sm:self-auto shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Agent</span>
        </Link>
      </div>

      {/* Search and status filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                submitSearch();
              }

              if (event.key === "Escape") {
                clearSearch();
              }
            }}
            placeholder="Search Agent by name"
            aria-label="Search Agents by name"
            maxLength={100}
            className="h-10 w-full rounded-xl border border-secondary-50/10 bg-neutral-900/50 pl-10 pr-10 text-xs text-secondary-50 placeholder:text-neutral-500 transition-colors focus:border-secondary-500/60 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 sm:text-sm"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-secondary-50/10 hover:text-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsStatusMenuOpen((open) => !open)}
            aria-haspopup="listbox"
            aria-expanded={isStatusMenuOpen}
            aria-label="Filter Agents by status"
            className="inline-flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-secondary-50/10 bg-neutral-900/50 px-3.5 text-xs font-semibold text-secondary-100 transition-colors hover:border-secondary-50/20 hover:bg-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60 sm:w-auto sm:text-sm"
          >
            <span className="inline-flex items-center gap-2">
              <Filter
                className="h-4 w-4 text-neutral-400"
                aria-hidden="true"
              />
              {getStatusLabel(statusFilter)}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-neutral-400 transition-transform ${
                isStatusMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isStatusMenuOpen ? (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsStatusMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="listbox"
                aria-label="Agent statuses"
                className="absolute right-0 z-40 mt-1.5 w-48 rounded-xl border border-secondary-50/10 bg-neutral-900 p-1.5 shadow-xl"
              >
                {STATUS_OPTIONS.map((option) => {
                  const isSelected = option.value === statusFilter;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectStatus(option.value)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                        isSelected
                          ? "bg-secondary-500/15 font-semibold text-secondary-100"
                          : "text-neutral-300 hover:bg-secondary-50/5 hover:text-secondary-50"
                      }`}
                    >
                      {option.label}
                      {isSelected ? (
                        <Check
                          className="h-3.5 w-3.5 text-secondary-300"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {showFirstAgentEmptyState ? (
        <AgentsEmptyState workspaceId={workspaceId} />
      ) : null}

      {showFilteredEmptyState ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-secondary-50/10 bg-neutral-950/30 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-secondary-50/10 bg-secondary-50/5 text-neutral-400">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-sm font-semibold text-secondary-50">
            No Agents found
          </h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-400">
            No Agents match your current search or status filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {visibleAgents.length > 0 ? (
        <AgentsTable agents={visibleAgents} workspaceId={workspaceId} />
      ) : null}

      {meta.totalPages > 1 ? (
        <nav
          aria-label="Agents pagination"
          className="flex items-center justify-between gap-3 border-t border-secondary-50/10 pt-5"
        >
          {meta.page > 1 ? (
            <Link
              href={pageHref(meta.page - 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/10 px-4 py-2 text-xs font-semibold text-neutral-500 opacity-60"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </span>
          )}

          <span className="text-xs text-neutral-400">
            Page {meta.page} of {meta.totalPages}
          </span>

          {meta.page < meta.totalPages ? (
            <Link
              href={pageHref(meta.page + 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/10 px-4 py-2 text-xs font-semibold text-neutral-500 opacity-60"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
