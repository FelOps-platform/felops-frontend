"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Plus,
  SearchX,
  X,
} from "lucide-react";
import { getWorkspacePath } from "@/features/workspaces/constants";
import { EmptyState, ErrorState } from "@/components/common";
import { deleteKnowledgeAction, retryKnowledgeAction } from "../actions";
import { DEFAULT_LIMIT, KNOWLEDGE_TYPES } from "../constants";
import type {
  KnowledgeItem,
  KnowledgeQueryParams,
  KnowledgeType,
  PaginationMeta,
} from "../types";
import { KnowledgeTable } from "./knowledge-table";
import { KnowledgeToolbar } from "./knowledge-toolbar";
import { KnowledgeActionModal } from "./KnowledgeActionModal";

const SEARCH_DEBOUNCE_MS = 350;
const POLL_INTERVAL_MS = 4000;
const TOAST_DURATION_MS = 4000;

interface KnowledgeViewProps {
  workspaceId: string;
  data: KnowledgeItem[];
  meta: PaginationMeta;
  query: KnowledgeQueryParams;
  errorMessage?: string | null;
  created?: boolean;
}

type ModalState =
  | { status: "closed" }
  | { status: "availability"; item: KnowledgeItem }
  | { status: "remove"; item: KnowledgeItem };

interface ToastNotification {
  type: "success" | "error";
  message: string;
}

export function KnowledgeView({
  workspaceId,
  data,
  meta,
  query,
  errorMessage = null,
  created = false,
}: KnowledgeViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const workspacePath = getWorkspacePath(workspaceId);

  // Data comes from the server page; keep a local copy for optimistic
  // mutations, resyncing whenever the server sends fresh props.
  const [items, setItems] = useState(data);
  const [syncedItems, setSyncedItems] = useState(data);

  if (syncedItems !== data) {
    setSyncedItems(data);
    setItems(data);
  }

  const initialSearch = query.search ?? "";
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [syncedSearch, setSyncedSearch] = useState(initialSearch);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  if (syncedSearch !== initialSearch) {
    setSyncedSearch(initialSearch);

    // Do not overwrite text the user is still editing when a stale server
    // response lands after a newer keystroke.
    const isDirty = searchInput.trim() !== syncedSearch.trim();

    if (!isSearchFocused && !isDirty) {
      setSearchInput(initialSearch);
    }
  }

  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const [modalState, setModalState] = useState<ModalState>({
    status: "closed",
  });
  const [isRemoving, setIsRemoving] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<ToastNotification | null>(
    created
      ? { type: "success", message: "Knowledge source added successfully." }
      : null,
  );

  // Remove the one-time flag without triggering another server render.
  useEffect(() => {
    if (!created) return;

    const url = new URL(window.location.href);
    url.searchParams.delete("created");
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [created]);

  const openAvailabilityModal = (item: KnowledgeItem) =>
    setModalState({ status: "availability", item });

  const openRemoveModal = (item: KnowledgeItem) =>
    setModalState({ status: "remove", item });

  const closeModal = useCallback(
    () => setModalState({ status: "closed" }),
    [],
  );

  const requestRemoveFromAvailability = () =>
    setModalState((current) =>
      current.status === "availability"
        ? { status: "remove", item: current.item }
        : current,
    );

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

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

    // Clear immediately instead of waiting for the debounce timer.
    if (!value.trim()) {
      replaceParams({ search: null, page: null });
    }
  };

  // Debounce search so typing does not trigger a server request per keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed === initialSearch) return;

    const timer = window.setTimeout(() => {
      replaceParams({ search: trimmed || null, page: null });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, initialSearch, replaceParams]);

  // Refresh the Server Component while any source is still processing.
  const hasProcessing = items.some(
    (item) => item.availability === "processing",
  );

  useEffect(() => {
    if (
      !hasProcessing ||
      modalState.status !== "closed" ||
      isRemoving ||
      isRetrying
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, POLL_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [
    hasProcessing,
    isRemoving,
    isRetrying,
    modalState.status,
    router,
  ]);

  const selectedItem =
    modalState.status !== "closed" ? modalState.item : null;

  const hasActiveFilters = Boolean(query.search || query.type || query.status);

  const pageHref = (page: number) => {
    const params = new URLSearchParams();

    if (query.search) params.set("search", query.search);
    if (query.type) params.set("type", query.type);
    if (query.status) params.set("status", query.status);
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

  // Optimistic remove with state rollback.
  const handleRemoveItem = async (id?: number) => {
    const targetId =
      id ?? (modalState.status !== "closed" ? modalState.item.id : null);
    if (targetId === null) return;

    const previousItems = items;
    const itemToRemove = items.find((item) => item.id === targetId);

    setItems((prev) => prev.filter((item) => item.id !== targetId));
    setIsRemoving(true);

    try {
      const result = await deleteKnowledgeAction(workspaceId, targetId);

      if (!result.ok) {
        setItems(previousItems);
        setToast({ type: "error", message: result.error });
        return;
      }

      closeModal();
      setToast({
        type: "success",
        message: `"${itemToRemove?.name || "Knowledge source"}" removed successfully.`,
      });
      startTransition(() => router.refresh());
    } catch {
      setItems(previousItems);
      setToast({
        type: "error",
        message:
          "Failed to remove knowledge source. Changes have been reverted.",
      });
    } finally {
      setIsRemoving(false);
    }
  };

  // Optimistic retry with state rollback.
  const handleRetryProcessing = async (id?: number) => {
    const targetId =
      id ?? (modalState.status !== "closed" ? modalState.item.id : null);
    if (targetId === null) return;

    const previousItems = items;
    const itemToRetry = items.find((item) => item.id === targetId);

    setItems((prev) =>
      prev.map((item) =>
        item.id === targetId
          ? { ...item, availability: "processing", errorMessage: null }
          : item,
      ),
    );
    setIsRetrying(true);

    try {
      const result = await retryKnowledgeAction(workspaceId, targetId);

      if (!result.ok) {
        setItems(previousItems);
        setToast({ type: "error", message: result.error });
        return;
      }

      setItems((prev) =>
        prev.map((item) => (item.id === targetId ? result.data : item)),
      );
      closeModal();
      setToast({
        type: "success",
        message: `Processing re-queued for "${itemToRetry?.name || "source"}".`,
      });
      startTransition(() => router.refresh());
    } catch {
      setItems(previousItems);
      setToast({
        type: "error",
        message: "Failed to retry processing. Changes have been reverted.",
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const handleTypeSelect = (type: KnowledgeType | "all") => {
    setIsTypeMenuOpen(false);
    replaceParams({
      type: type === "all" ? null : type,
      page: null,
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    setIsTypeMenuOpen(false);
    replaceParams({
      search: null,
      type: null,
      status: null,
      page: null,
    });
  };

  const lastAvailablePage = Math.max(1, meta.totalPages);
  const isPageOutOfRange =
    items.length === 0 && meta.page > lastAvailablePage;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-secondary-50/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-secondary-50">
            Knowledge
          </h1>
          <p className="text-xs sm:text-sm text-secondary-100 mt-1 max-w-xl">
            Manage shared knowledge sources that your Workspace Agents can use
            to understand your business and perform tasks.
          </p>
        </div>

        {/* Add Knowledge Source Button */}
        <Link
          href={`${workspacePath}/knowledge/new`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-500 hover:bg-secondary-600 text-secondary-50 font-semibold text-xs sm:text-sm transition-all shadow-md active:scale-[0.99] cursor-pointer self-start sm:self-auto shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Knowledge Source</span>
        </Link>
      </div>

      {errorMessage ? (
        <ErrorState
          title="Failed to Load Knowledge Sources"
          description={errorMessage}
          retryLabel="Retry Connection"
          onRetry={() => startTransition(() => router.refresh())}
        />
      ) : (
        <div className="space-y-4">
          <KnowledgeToolbar
            searchQuery={searchInput}
            onSearchChange={handleSearchChange}
            onSearchFocus={() => setIsSearchFocused(true)}
            onSearchBlur={() => setIsSearchFocused(false)}
            selectedType={query.type ?? "all"}
            onTypeSelect={handleTypeSelect}
            categories={KNOWLEDGE_TYPES}
            isTypeMenuOpen={isTypeMenuOpen}
            onToggleTypeMenu={() => setIsTypeMenuOpen((open) => !open)}
            onCloseTypeMenu={() => setIsTypeMenuOpen(false)}
          />

          {items.length === 0 ? (
            isPageOutOfRange ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title="This page is empty"
                description="The page you requested no longer has any knowledge sources."
                primaryAction={{
                  label: `Go to page ${lastAvailablePage}`,
                  onClick: () => goToPage(lastAvailablePage),
                  icon: <ChevronLeft className="h-4 w-4" aria-hidden="true" />,
                }}
              />
            ) : hasActiveFilters ? (
              <EmptyState
                icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                title="No knowledge sources found"
                description="No sources match your search or selected type."
                primaryAction={{
                  label: "Reset filters",
                  onClick: clearFilters,
                }}
              />
            ) : (
              <EmptyState
                icon={<Database className="h-7 w-7" aria-hidden="true" />}
                title="No Knowledge Sources Found"
                description="You haven't added any knowledge documents or URLs to this workspace yet. Add your first source to train Agents."
                primaryAction={{
                  label: "Add Knowledge Source",
                  href: `${workspacePath}/knowledge/new`,
                  icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                }}
              />
            )
          ) : (
            <div
              className={`space-y-4 transition-opacity ${
                isPending ? "pointer-events-none opacity-60" : ""
              }`}
              aria-busy={isPending}
            >
              <KnowledgeTable
                items={items}
                onOpenAvailability={openAvailabilityModal}
                onOpenRemove={openRemoveModal}
              />

              {meta.totalPages > 1 ? (
                <nav
                  aria-label="Knowledge pagination"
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

      <KnowledgeActionModal
        workspaceId={workspaceId}
        isOpen={modalState.status !== "closed"}
        mode={modalState.status === "remove" ? "remove" : "availability"}
        item={selectedItem}
        onClose={closeModal}
        onRequestRemove={requestRemoveFromAvailability}
        onRemoveSource={handleRemoveItem}
        onRetryProcessing={handleRetryProcessing}
        isRemoving={isRemoving}
        isRetrying={isRetrying}
      />

      {toast ? (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className="fixed top-5 right-5 z-50 max-w-sm"
        >
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm shadow-xl flex items-start gap-2.5 animate-in slide-in-from-bottom-2 duration-150 ${
              toast.type === "error"
                ? "bg-wrong-50 border-wrong-200 text-wrong-950"
                : "bg-right-50 border-right-200 text-right-950"
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === "error" ? (
                <AlertCircle className="w-4 h-4 text-wrong-600" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-right-600" />
              )}
            </div>
            <div className="flex-1 leading-snug">{toast.message}</div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="shrink-0 text-neutral-400 hover:text-neutral-700 p-0.5 cursor-pointer rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default KnowledgeView;
