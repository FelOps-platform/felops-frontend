"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useFormContext } from "react-hook-form";
import {
  Check,
  Database,
  FileText,
  Globe,
  RefreshCw,
  Search,
  TriangleAlert,
} from "lucide-react";
import {
  formatKnowledgeErrorMessage,
  type KnowledgeStatus,
  type KnowledgeType,
} from "@/features/knowledge";
import { getWorkspaceKnowledge } from "@/features/knowledge/service";
import { getWorkspacePath } from "@/features/workspaces/constants";
import type { AgentFormData } from "../../schema";

interface KnowledgeStepProps {
  workspaceId: string;
}

const STATUS_BADGES: Record<
  KnowledgeStatus,
  { label: string; className: string; dotClassName: string }
> = {
  Ready: {
    label: "Ready",
    className: "border-right-200 bg-right-50 text-right-900",
    dotClassName: "bg-right-600",
  },
  Processing: {
    label: "Processing",
    className: "border-secondary2-200 bg-secondary2-50 text-secondary2-900",
    dotClassName: "bg-secondary2-600 animate-pulse",
  },
  Failed: {
    label: "Processing failed",
    className: "border-wrong-200 bg-wrong-50 text-wrong-900",
    dotClassName: "bg-wrong-600",
  },
};

const TYPE_BADGES: Record<
  KnowledgeType,
  { label: string; className: string; avatarClassName: string }
> = {
  PDF: {
    label: "Document",
    className: "border-neutral-200 bg-neutral-100 text-neutral-800",
    avatarClassName: "bg-secondary-500 text-secondary-50",
  },
  DOCX: {
    label: "Document",
    className: "border-neutral-200 bg-neutral-100 text-neutral-800",
    avatarClassName: "bg-secondary-500 text-secondary-50",
  },
  TXT: {
    label: "Document",
    className: "border-neutral-200 bg-neutral-100 text-neutral-800",
    avatarClassName: "bg-secondary-500 text-secondary-50",
  },
  URL: {
    label: "URL",
    className: "border-secondary-200 bg-secondary-50 text-secondary-800",
    avatarClassName: "bg-primary-500 text-secondary-950",
  },
};

export function KnowledgeStep({ workspaceId }: KnowledgeStepProps) {
  const workspacePath = getWorkspacePath(workspaceId);
  const { watch, getValues, setValue } = useFormContext<AgentFormData>();
  const selectedKnowledgeIds = watch("knowledgeIds") || [];
  const items = watch("knowledge") || [];

  const [isLoading, setIsLoading] = useState(
    () => getValues("knowledge").length === 0,
  );
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadKnowledge() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getWorkspaceKnowledge(workspaceId);
        // The form survives this step, so keep its catalog in sync even if the
        // user navigates forward before the request settles.
        setValue("knowledge", data, { shouldDirty: false });
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load Knowledge sources. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadKnowledge();

    return () => {
      isMounted = false;
    };
  }, [workspaceId, reloadKey, setValue]);

  const filteredItems = items.filter((item) => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.source.toLowerCase().includes(query)
    );
  });

  const readyItemIds = items
    .filter((item) => item.status === "Ready")
    .map((item) => item.id);

  const selectedCount = items.filter((item) =>
    selectedKnowledgeIds.includes(item.id),
  ).length;

  const allReadySelected =
    readyItemIds.length > 0 &&
    readyItemIds.every((id) => selectedKnowledgeIds.includes(id));

  const handleToggleItem = (item: AgentFormData["knowledge"][number]) => {
    if (item.status !== "Ready") return;

    const currentSet = new Set(selectedKnowledgeIds);
    if (currentSet.has(item.id)) {
      currentSet.delete(item.id);
    } else {
      currentSet.add(item.id);
    }

    setValue("knowledgeIds", Array.from(currentSet), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleToggleSelectAll = () => {
    if (allReadySelected) {
      setValue(
        "knowledgeIds",
        selectedKnowledgeIds.filter((id) => !readyItemIds.includes(id)),
        { shouldValidate: true, shouldDirty: true },
      );
      return;
    }

    setValue(
      "knowledgeIds",
      Array.from(new Set([...selectedKnowledgeIds, ...readyItemIds])),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-neutral-900 tracking-tight">
          Configure Knowledge
        </h2>
        <p className="text-xs text-secondary-400 mt-1">
          Select existing Knowledge sources from your Workspace to make them
          available to this Agent.
        </p>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-wrong-200 bg-wrong-50/60 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-wrong-100 border border-wrong-200 flex items-center justify-center text-wrong-600 mb-4 shadow-xs">
            <TriangleAlert className="w-7 h-7" />
          </div>

          <h3 className="text-base font-bold text-neutral-900 tracking-tight">
            Couldn&apos;t load Knowledge sources
          </h3>
          <p className="text-sm text-neutral-700 mt-1.5 max-w-md leading-relaxed">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-secondary-500 hover:bg-secondary-600 text-secondary-50 transition-all shadow-xs hover:shadow-sm active:scale-[0.99] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try again</span>
          </button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-10 bg-neutral-200/80 rounded-xl w-full max-w-md" />
          <div className="h-24 bg-neutral-200/60 rounded-2xl w-full" />
          <div className="h-24 bg-neutral-200/60 rounded-2xl w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 sm:p-14 text-center rounded-2xl border border-neutral-300 bg-neutral-50/60 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-secondary-950 border border-neutral-950 flex items-center justify-center text-neutral-50 mb-4 shadow-xs">
            <Database
              className="w-8 h-8"
              stroke="currentColor"
              strokeWidth={3}
            />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
            No Knowledge sources available
          </h3>
          <p className="text-sm text-neutral-600 mt-1.5 max-w-sm leading-relaxed w-80">
            Add Knowledge sources at the Workspace level before assigning them
            to an Agent.
          </p>

          <Link
            href={`${workspacePath}/knowledge/new`}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-secondary-500 hover:bg-secondary-600 text-secondary-50 transition-all shadow-xs hover:shadow-sm active:scale-[0.99]"
          >
            <span>Add Knowledge Source</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search knowledge by name or source..."
                aria-label="Search knowledge sources"
                className="w-full pl-10 pr-4 py-2 text-sm text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl placeholder:text-neutral-400 focus:outline-none focus:border-secondary-500 focus:ring-2 focus:ring-secondary-500/20 transition-all"
              />
            </div>

            {/* Quick Stats & Select All Toggle */}
            <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-neutral-600">
              <span>
                <strong className="text-neutral-900 font-semibold">
                  {selectedCount}
                </strong>{" "}
                of {items.length} selected
              </span>

              <span className="text-neutral-300" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={handleToggleSelectAll}
                disabled={readyItemIds.length === 0}
                className="font-semibold text-secondary-500 hover:text-secondary-600 hover:underline underline-offset-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline"
              >
                {allReadySelected ? "Deselect All" : "Select All"}
              </button>
            </div>
          </div>

          {/* Knowledge Cards (Scrollable) */}
          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1.5">
            {filteredItems.length === 0 ? (
              <div className="p-8 text-center border border-neutral-200 rounded-2xl text-neutral-500 text-sm">
                No knowledge sources match your search &quot;{searchQuery}
                &quot;.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isReady = item.status === "Ready";
                const isSelected = selectedKnowledgeIds.includes(item.id);
                const statusBadge = STATUS_BADGES[item.status];
                const typeBadge = TYPE_BADGES[item.type];
                const TypeIcon = item.type === "URL" ? Globe : FileText;

                return (
                  <div
                    key={item.id}
                    className={`group relative flex items-start gap-3 p-4 sm:p-5 rounded-2xl border transition-all ${
                      !isReady
                        ? "bg-neutral-100/40 border-neutral-200"
                        : isSelected
                          ? "bg-neutral-100 border-secondary-500 shadow-xs ring-1 ring-secondary-500/30"
                          : "bg-neutral-50 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100/60"
                    }`}
                  >
                    <label
                      className={`flex flex-1 min-w-0 items-center gap-3.5 ${
                        isReady ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={!isReady}
                        onChange={() => handleToggleItem(item)}
                        aria-label={`Select ${item.name}`}
                        className="sr-only peer"
                      />

                      <span
                        aria-hidden="true"
                        className={`flex w-5 h-5 shrink-0 rounded-md items-center justify-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-secondary-500/40 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-neutral-50 ${
                          isSelected
                            ? "bg-secondary-500 text-secondary-50 shadow-xs"
                            : isReady
                              ? "border border-neutral-300 bg-neutral-50 group-hover:border-neutral-400"
                              : "border border-neutral-300 bg-neutral-200"
                        }`}
                      >
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        )}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex w-9 h-9 rounded-xl items-center justify-center shrink-0 shadow-xs ${typeBadge.avatarClassName}`}
                      >
                        <TypeIcon className="w-4 h-4" />
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold tracking-tight ${
                              isReady ? "text-neutral-900" : "text-neutral-700"
                            }`}
                          >
                            {item.name}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-semibold ${statusBadge.className}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClassName}`}
                            />
                            {statusBadge.label}
                          </span>
                        </span>

                        <span className="block text-xs text-neutral-700 leading-relaxed mt-1">
                          {item.source}
                        </span>

                        {item.status === "Failed" && item.errorMessage && (
                          <span className="mt-2 flex items-start gap-1.5 text-xs text-wrong-700">
                            <TriangleAlert
                              aria-hidden="true"
                              className="mt-0.5 w-3.5 h-3.5 shrink-0 text-wrong-600"
                            />
                            <span>
                              {formatKnowledgeErrorMessage(item.errorMessage)}
                            </span>
                          </span>
                        )}
                      </span>
                    </label>

                    <div className="flex shrink-0 items-start pt-0.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-semibold ${typeBadge.className}`}
                      >
                        {typeBadge.label}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default KnowledgeStep;
