"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SearchX,
  X,
} from "lucide-react";

import { getWorkspacePath } from "@/features/workspaces/constants";
import type { Agent, PaginationMeta } from "../types";
import { AgentsEmptyState } from "./agents-empty-state";
import { AgentsErrorState } from "./agents-error-state";
import { AgentsTable } from "./agents-table";

interface AgentsViewProps {
  workspaceId: string;
  agents: Agent[];
  meta: PaginationMeta;
  search: string;
  errorMessage?: string | null;
}

const SEARCH_DEBOUNCE_MS = 350;

export function AgentsView({
  workspaceId,
  agents,
  meta,
  search,
  errorMessage,
}: AgentsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  const [searchInput, setSearchInput] = useState(search);

  // Keep the local search in sync when the URL changes (back/forward, clear).
  // This is React's recommended way to adjust state when a prop changes.
  const [syncedSearch, setSyncedSearch] = useState(search);

  if (syncedSearch !== search) {
    setSyncedSearch(search);
    setSearchInput(search);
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

  const submitSearch = () => {
    replaceParams({ q: searchInput.trim() || null, page: null });
  };

  const clearSearch = () => {
    setSearchInput("");
    replaceParams({ q: null, page: null });
  };

  const hasActiveSearch =
    search.trim().length > 0 || searchInput.trim().length > 0;

  const showFirstAgentEmptyState = !hasActiveSearch && meta.total === 0;
  const showFilteredEmptyState = hasActiveSearch && agents.length === 0;

  const pageHref = (page: number) => {
    const params = new URLSearchParams();

    if (search) params.set("q", search);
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

      {/* Search */}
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

      {errorMessage ? (
        <AgentsErrorState
          message={errorMessage}
          onRetry={() => router.refresh()}
        />
      ) : null}

      {!errorMessage && showFirstAgentEmptyState ? (
        <AgentsEmptyState workspaceId={workspaceId} />
      ) : null}

      {!errorMessage && showFilteredEmptyState ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-secondary-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-sm font-semibold text-neutral-900">
            No Agents found
          </h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-600">
            No Agents match your current search.
          </p>
          <button
            type="button"
            onClick={clearSearch}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500/60"
          >
            Clear search
          </button>
        </div>
      ) : null}

      {!errorMessage && agents.length > 0 ? (
        <AgentsTable agents={agents} workspaceId={workspaceId} />
      ) : null}

      {!errorMessage && meta.totalPages > 1 ? (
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
              <ChevronRight className="h-4 w-4"  aria-hidden="true" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
