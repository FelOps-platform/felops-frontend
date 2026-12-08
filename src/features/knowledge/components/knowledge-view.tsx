"use client";

import { useCallback, useEffect, useState } from "react";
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
import type {
  KnowledgeItem,
  KnowledgeQueryParams,
  KnowledgeType,
  PaginationMeta,
} from "../types";
import { KnowledgeTable } from "./knowledge-table";
import { KnowledgeToolbar } from "./knowledge-toolbar";
import { KnowledgeActionModal } from "./KnowledgeActionModal";
import { useKnowledgeModal } from "../hooks/use-knowledge-modal";
import { useKnowledgePolling } from "../hooks/use-knowledge-polling";

const KNOWLEDGE_TYPES: KnowledgeType[] = ["pdf", "docx", "txt", "url"];
const SEARCH_DEBOUNCE_MS = 350;
const DEFAULT_LIMIT = 20;

interface KnowledgeViewProps {
  workspaceId: string;
  data: KnowledgeItem[];
  meta: PaginationMeta;
  query: KnowledgeQueryParams;
  errorMessage?: string | null;
}

interface ToastNotification {
  id: string;
  type: "success" | "error";
  message: string;
}

export function KnowledgeView({
  workspaceId,
  data,
  meta,
  query,
  errorMessage = null,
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

  if (syncedSearch !== initialSearch) {
    setSyncedSearch(initialSearch);
    setSearchInput(initialSearch);
  }

  // Toolbar, modal, and mutation states
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const { modalState, openAvailabilityModal, openRemoveModal, closeModal } =
    useKnowledgeModal();

  const [isRemoving, setIsRemoving] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  // Toast feedback state
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = useCallback(
    (type: ToastNotification["type"], message: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    [],
  );

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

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

      router.replace(nextPath, { scroll: false });
    },
    [pathname, router],
  );

  // Debounce search so typing does not trigger a server request per keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed === initialSearch) return;

    const timer = window.setTimeout(() => {
      replaceParams({ search: trimmed || null, page: null });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, initialSearch, replaceParams]);

  // Background polling for items in "processing" state (pauses when hidden).
  // Refreshing the Server Component keeps a single source of truth.
  useKnowledgePolling({
    items,
    onPoll: () => router.refresh(),
    intervalMs: 4000,
  });

  const selectedItem =
    modalState.status !== "closed"
      ? items.find((i) => i.id === modalState.itemId) || null
      : null;

  const hasActiveFilters = Boolean(
    query.search || query.type || query.status,
  );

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

  // Optimistic Remove with State Rollback
  const handleRemoveItem = async (id?: number) => {
    const targetId =
      id ?? (modalState.status !== "closed" ? modalState.itemId : null);
    if (targetId === null) return;

    const previousItems = items;
    const itemToRemove = items.find((i) => i.id === targetId);

    // 1. Optimistic UI update
    setItems((prev) => prev.filter((item) => item.id !== targetId));
    setIsRemoving(true);

    try {
      const result = await deleteKnowledgeAction(workspaceId, targetId);

      if (!result.ok) {
        // 2. Rollback state on failure
        setItems(previousItems);
        addToast("error", result.error);
        return;
      }

      closeModal();
      addToast(
        "success",
        `"${itemToRemove?.name || "Knowledge source"}" removed successfully.`,
      );
      router.refresh();
    } catch {
      setItems(previousItems);
      addToast(
        "error",
        "Failed to remove knowledge source. Changes have been reverted.",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  // Optimistic Retry with State Rollback
  const handleRetryProcessing = async (id?: number) => {
    const targetId =
      id ?? (modalState.status !== "closed" ? modalState.itemId : null);
    if (targetId === null) return;

    const previousItems = items;
    const itemToRetry = items.find((i) => i.id === targetId);

    // 1. Optimistic UI update: Set to Processing and clear error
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
        // 2. Rollback state on failure
        setItems(previousItems);
        addToast("error", result.error);
        return;
      }

      setItems((prev) =>
        prev.map((item) => (item.id === targetId ? result.data : item)),
      );
      closeModal();
      addToast(
        "success",
        `Processing re-queued for "${itemToRetry?.name || "source"}".`,
      );
      router.refresh();
    } catch {
      setItems(previousItems);
      addToast(
        "error",
        "Failed to retry processing. Changes have been reverted.",
      );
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
    replaceParams({
      search: null,
      type: null,
      status: null,
      page: null,
    });
  };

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

      {/* STATE 1: ERROR STATE WITH WORKING RETRY */}
      {errorMessage ? (
        <ErrorState
          title="Failed to Load Knowledge Sources"
          description={errorMessage}
          retryLabel="Retry Connection"
          onRetry={() => router.refresh()}
        />
      ) : (
        <div className="space-y-4">
          <KnowledgeToolbar
            searchQuery={searchInput}
            onSearchChange={setSearchInput}
            selectedType={query.type ?? "all"}
            onTypeSelect={handleTypeSelect}
            categories={KNOWLEDGE_TYPES}
            isTypeMenuOpen={isTypeMenuOpen}
            onToggleTypeMenu={() => setIsTypeMenuOpen((open) => !open)}
            onCloseTypeMenu={() => setIsTypeMenuOpen(false)}
          />

          {/* STATE 2: EMPTY STATE (no sources or no matches) */}
          {items.length === 0 ? (
            hasActiveFilters ? (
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
            /* STATE 3: SUCCESS STATE */
            <div className="space-y-4">
              <KnowledgeTable
                items={items}
                onOpenAvailability={(item) => openAvailabilityModal(item.id)}
                onOpenRemove={(item) => openRemoveModal(item.id)}
              />

              {meta.totalPages > 1 ? (
                <nav
                  aria-label="Knowledge pagination"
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
          )}
        </div>
      )}

      {/* Action Dialog (Discriminated union: availability vs remove) */}
      <KnowledgeActionModal
        isOpen={modalState.status !== "closed"}
        mode={modalState.status === "remove" ? "remove" : "availability"}
        item={selectedItem}
        onClose={closeModal}
        onRemoveSource={handleRemoveItem}
        onRetryProcessing={handleRetryProcessing}
        isRemoving={isRemoving}
        isRetrying={isRetrying}
      />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          aria-atomic="true"
          className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto p-3.5 rounded-xl border text-xs sm:text-sm shadow-xl flex items-start gap-2.5 animate-in slide-in-from-bottom-2 duration-150 ${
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
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 text-neutral-400 hover:text-neutral-700 p-0.5 cursor-pointer rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default KnowledgeView;
