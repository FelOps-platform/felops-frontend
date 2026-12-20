"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  SearchX,
  Zap,
} from "lucide-react";
import { EmptyState, ErrorState } from "@/components/common";
import { getWorkspacePath } from "@/features/workspaces/constants";
import { DEFAULT_LIMIT } from "../constants";
import type {
  ActionAvailability,
  ActionCategory,
  ActionItem,
  ActionSideEffect,
  ActionsPaginationMeta,
  ActionsQueryParams,
  ActionsStats,
} from "../types";
import { ActionsStatsCards } from "./actions-stats";
import { ActionsTable } from "./actions-table";
import { ActionsToolbar } from "./actions-toolbar";
import { ActionDetailsDrawer } from "./action-details-drawer";

const SEARCH_DEBOUNCE_MS = 350;

interface ActionsViewProps {
  workspaceId: string;
  items: ActionItem[];
  stats: ActionsStats;
  meta: ActionsPaginationMeta;
  query: ActionsQueryParams;
  errorMessage?: string | null;
}

export function ActionsView({
  workspaceId,
  items,
  stats,
  meta,
  query,
  errorMessage = null,
}: ActionsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  const initialSearch = query.search ?? "";
  const initialIntegration = query.integrationKey ?? "";
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [integrationInput, setIntegrationInput] = useState(initialIntegration);
  const [syncedFilters, setSyncedFilters] = useState({
    search: initialSearch,
    integration: initialIntegration,
  });
  const [isFilterFocused, setIsFilterFocused] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [selectedAction, setSelectedAction] = useState<ActionItem | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const openDetails = useCallback((item: ActionItem) => {
    setSelectedAction(item);
    setIsDetailsOpen(true);
  }, []);

  const closeDetails = useCallback(() => {
    setIsDetailsOpen(false);
  }, []);

  if (
    syncedFilters.search !== initialSearch ||
    syncedFilters.integration !== initialIntegration
  ) {
    setSyncedFilters({
      search: initialSearch,
      integration: initialIntegration,
    });

    const isDirty =
      searchInput.trim() !== syncedFilters.search.trim() ||
      integrationInput.trim() !== syncedFilters.integration.trim();

    if (!isFilterFocused && !isDirty) {
      setSearchInput(initialSearch);
      setIntegrationInput(initialIntegration);
    }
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

      const nextQuery = params.toString();
      const nextPath = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      const currentPath = `${window.location.pathname}${window.location.search}`;

      if (currentPath === nextPath) return;

      startTransition(() => {
        router.replace(nextPath, { scroll: false });
      });
    },
    [pathname, router, startTransition],
  );

  const handleSearchChange = (value: string) => {
    setSearchInput(value);

    if (!value.trim()) {
      replaceParams({ search: null, page: null });
    }
  };

  useEffect(() => {
    const trimmedSearch = searchInput.trim();
    const trimmedIntegration = integrationInput.trim();
    const currentSearch = query.search ?? "";
    const currentIntegration = query.integrationKey ?? "";

    if (
      trimmedSearch === currentSearch &&
      trimmedIntegration === currentIntegration
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      replaceParams({
        search: trimmedSearch || null,
        integration_key: trimmedIntegration || null,
        page: null,
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [
    searchInput,
    integrationInput,
    query.search,
    query.integrationKey,
    replaceParams,
  ]);

  const handleFilterChange = (
    key: "category" | "availability" | "side_effect",
    value: string,
  ) => {
    replaceParams({ [key]: value === "all" ? null : value, page: null });
  };

  const clearFilters = () => {
    setSearchInput("");
    setIntegrationInput("");
    replaceParams({
      search: null,
      integration_key: null,
      category: null,
      availability: null,
      side_effect: null,
      page: null,
    });
  };

  const hasActiveFilters = Boolean(
    query.search ||
      query.integrationKey ||
      query.category ||
      query.availability ||
      query.sideEffect,
  );

  const pageHref = (page: number) => {
    const params = new URLSearchParams();

    if (query.search) params.set("search", query.search);
    if (query.integrationKey) {
      params.set("integration_key", query.integrationKey);
    }
    if (query.category) params.set("category", query.category);
    if (query.availability) params.set("availability", query.availability);
    if (query.sideEffect) params.set("side_effect", query.sideEffect);
    if (query.limit && query.limit !== DEFAULT_LIMIT) {
      params.set("limit", String(query.limit));
    }
    if (page > 1) params.set("page", String(page));

    const nextQuery = params.toString();
    return nextQuery ? `${pathname}?${nextQuery}` : pathname;
  };

  const goToPage = (page: number) => {
    startTransition(() => {
      router.push(pageHref(page), { scroll: false });
    });
  };

  const lastAvailablePage = Math.max(1, meta.totalPages);
  const isPageOutOfRange =
    items.length === 0 &&
    meta.total > 0 &&
    meta.page > lastAvailablePage;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-secondary-50/10">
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
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-50 tracking-tight">
              Actions
            </h1>
            <p className="text-xs text-secondary-100 mt-0.5 max-w-xl">
              Browse the Actions available in this Workspace and review their
              access and availability.
            </p>
          </div>
        </div>
      </div>

      {errorMessage ? (
        <ErrorState
          title="Failed to Load Actions"
          description={errorMessage}
          retryLabel="Retry Connection"
          onRetry={() => startTransition(() => router.refresh())}
        />
      ) : (
        <div className="space-y-4">
          <ActionsStatsCards stats={stats} />

          <ActionsToolbar
            searchQuery={searchInput}
            onSearchChange={handleSearchChange}
            onSearchFocus={() => setIsFilterFocused(true)}
            onSearchBlur={() => setIsFilterFocused(false)}
            integrationQuery={integrationInput}
            onIntegrationChange={setIntegrationInput}
            onIntegrationFocus={() => setIsFilterFocused(true)}
            onIntegrationBlur={() => setIsFilterFocused(false)}
            selectedCategory={query.category ?? "all"}
            onCategoryChange={(value: ActionCategory | "all") =>
              handleFilterChange("category", value)
            }
            selectedAvailability={query.availability ?? "all"}
            onAvailabilityChange={(value: ActionAvailability | "all") =>
              handleFilterChange("availability", value)
            }
            selectedSideEffect={query.sideEffect ?? "all"}
            onSideEffectChange={(value: ActionSideEffect | "all") =>
              handleFilterChange("side_effect", value)
            }
          />

          {items.length === 0 ? (
            isPageOutOfRange ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title="This page is empty"
                description="The page you requested no longer has any Actions."
                primaryAction={{
                  label: `Go to page ${lastAvailablePage}`,
                  onClick: () => goToPage(lastAvailablePage),
                  icon: <ChevronLeft className="h-4 w-4" aria-hidden="true" />,
                }}
              />
            ) : hasActiveFilters ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title="No Actions found"
                description="No Actions match your current search or filters."
                primaryAction={{
                  label: "Reset filters",
                  onClick: clearFilters,
                }}
              />
            ) : (
              <EmptyState
                icon={<Zap className="h-7 w-7" aria-hidden="true" />}
                title="No Actions available"
                description="No Actions are available in this Workspace yet."
              />
            )
          ) : (
            <div
              className={`space-y-4 transition-opacity ${
                isPending ? "pointer-events-none opacity-60" : ""
              }`}
              aria-busy={isPending}
            >
              <ActionsTable items={items} onSelectAction={openDetails} />

              {meta.totalPages > 1 ? (
                <nav
                  aria-label="Actions pagination"
                  className="flex items-center justify-between gap-3 border-t border-secondary-50/10 pt-5"
                >
                  {meta.page > 1 ? (
                    <button
                      type="button"
                      onClick={() => goToPage(meta.page - 1)}
                      className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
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
                    <button
                      type="button"
                      onClick={() => goToPage(meta.page + 1)}
                      className="inline-flex items-center gap-2 rounded-xl border border-secondary-50/15 bg-neutral-900/60 px-4 py-2 text-xs font-semibold text-secondary-50 transition-colors hover:border-secondary-50/30 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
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
          )}
        </div>
      )}

      <ActionDetailsDrawer
        open={isDetailsOpen}
        onClose={closeDetails}
        actionToolKey={selectedAction?.toolKey}
        actionName={selectedAction?.name}
      />
    </div>
  );
}
