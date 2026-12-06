"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { Bot, Check, Plug, Search, TriangleAlert } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getWorkspacePath } from "@/features/workspaces/constants";
import type { AgentFormData } from "../../schema";
import { getWorkspaceActions } from "../../workspace-actions.mock";

interface ActionsStepProps {
  workspaceId: string;
}

const INTEGRATION_AVATAR_STYLES: Record<string, string> = {
  Salesforce: "bg-secondary-600 text-white",
  SF: "bg-secondary-600 text-white",

  Slack: "bg-right-900  text-white",

  SAP: "bg-primary-700 text-white",

  Gmail: "bg-error-800 text-white",
  GM: "bg-error-800 text-white",

  Jira: "bg-secondary2-800 text-white",
  JI: "bg-secondary2-800 text-white",

  GitHub: "bg-neutral-800 text-neutral-50",

  "CRM Core": "bg-secondary-500 text-secondary-50",

  "Ledger Cloud": "bg-primary-500 text-secondary-950",

  Linear: "bg-secondary2-500 text-secondary-950",

  Default: "bg-neutral-600 text-white",
};

function getIntegrationInitial(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || "A";
}

function getIntegrationAvatarStyle(name?: string) {
  return (
    (name && INTEGRATION_AVATAR_STYLES[name]) ||
    "bg-neutral-200 text-neutral-900"
  );
}

function getAvailabilityBadge(isAvailable: boolean) {
  return isAvailable
    ? {
        label: "Available",
        className: "border-right-200 bg-right-50 text-right-900",
        dotClassName: "bg-right-600",
      }
    : {
        label: "Unavailable",
        className: "border-secondary2-200 bg-secondary2-50 text-secondary2-900",
        dotClassName: "bg-secondary2-600",
      };
}

export function ActionsStep({ workspaceId }: ActionsStepProps) {
  const workspacePath = getWorkspacePath(workspaceId);
  const { watch, getValues, setValue } = useFormContext<AgentFormData>();
  const selectedActionIds = watch("actionIds") || [];
  const actions = watch("actions") || [];

  const [isLoading, setIsLoading] = useState(
    () => getValues("actions").length === 0,
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;

    // Seed the form once with the workspace action catalog, then let the
    // form state own the data (including requiresApproval).
    if (getValues("actions").length > 0) return;

    getWorkspaceActions(workspaceId).then((data) => {
      // The form survives this step, so keep its catalog in sync even if the
      // user navigates forward before the request settles.
      setValue("actions", data, { shouldDirty: false });

      if (isMounted) {
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [workspaceId, getValues, setValue]);

  const filteredActions = actions.filter((action) => {
    const query = searchQuery.toLowerCase();
    return (
      action.name.toLowerCase().includes(query) ||
      action.description.toLowerCase().includes(query) ||
      action.integrationName?.toLowerCase().includes(query)
    );
  });

  const availableActionIds = actions
    .filter((action) => action.isAvailable)
    .map((action) => action.id);

  const selectedCount = actions.filter((action) =>
    selectedActionIds.includes(action.id),
  ).length;

  const allAvailableSelected =
    availableActionIds.length > 0 &&
    availableActionIds.every((id) => selectedActionIds.includes(id));

  const handleToggleAction = (actionId: string) => {
    const action = actions.find((item) => item.id === actionId);
    if (!action?.isAvailable) return;

    const currentSet = new Set(selectedActionIds);
    if (currentSet.has(actionId)) {
      currentSet.delete(actionId);
    } else {
      currentSet.add(actionId);
    }
    setValue("actionIds", Array.from(currentSet), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleToggleSelectAll = () => {
    if (allAvailableSelected) {
      setValue(
        "actionIds",
        selectedActionIds.filter((id) => !availableActionIds.includes(id)),
        { shouldValidate: true, shouldDirty: true },
      );
      return;
    }

    setValue(
      "actionIds",
      Array.from(new Set([...selectedActionIds, ...availableActionIds])),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const handleToggleApproval = (actionId: string) => {
    setValue(
      "actions",
      getValues("actions").map((action) =>
        action.id === actionId && action.isAvailable
          ? { ...action, requiresApproval: !action.requiresApproval }
          : action,
      ),
      { shouldDirty: true },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-neutral-900 tracking-tight">
          Assign Workspace Actions
        </h2>
        <p className="text-xs text-secondary-400 mt-1">
          Choose which available Actions this Agent may request. Policies still
          apply at execution time.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-10 bg-neutral-200/80 rounded-xl w-full max-w-md" />
          <div className="h-24 bg-neutral-200/60 rounded-2xl w-full" />
          <div className="h-24 bg-neutral-200/60 rounded-2xl w-full" />
        </div>
      ) : actions.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 sm:p-14 text-center rounded-2xl border border-neutral-300 bg-neutral-50/60 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-secondary-950 border border-neutral-950 flex items-center justify-center text-neutral-50 mb-4 shadow-xs">
            <Bot className="w-8 h-8" stroke="currentColor" strokeWidth={3} />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
            No Workspace Actions available
          </h3>
          <p className="text-sm text-neutral-600 mt-1.5 max-w-sm leading-relaxed w-80">
            Connect and configure Actions at the Workspace level before
            assigning them to an Agent.
          </p>

          <Link
            href={`${workspacePath}/integrations`}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-secondary-500 hover:bg-secondary-600 text-secondary-50 transition-all shadow-xs hover:shadow-sm active:scale-[0.99]"
          >
            <span>Open Integration & Actions</span>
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
                placeholder="Search actions by name, description, or integration..."
                aria-label="Search workspace actions"
                className="w-full pl-10 pr-4 py-2 text-sm text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl placeholder:text-neutral-400 focus:outline-none focus:border-secondary-500 focus:ring-2 focus:ring-secondary-500/20 transition-all"
              />
            </div>

            {/* Quick Stats & Select All Toggle */}
            <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-neutral-600">
              <span>
                <strong className="text-neutral-900 font-semibold">
                  {selectedCount}
                </strong>{" "}
                of {actions.length} selected
              </span>

              <span className="text-neutral-300" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={handleToggleSelectAll}
                className="font-semibold text-secondary-500 hover:text-secondary-600 hover:underline underline-offset-2 cursor-pointer transition-colors"
              >
                {allAvailableSelected ? "Deselect All" : "Select All"}
              </button>
            </div>
          </div>

          {/* Action Cards (Scrollable) */}
          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1.5">
            {filteredActions.length === 0 ? (
              <div className="p-8 text-center border border-neutral-200 rounded-2xl text-neutral-500 text-sm">
                No actions match your search &quot;{searchQuery}&quot;.
              </div>
            ) : (
              filteredActions.map((action) => {
                const isSelected = selectedActionIds.includes(action.id);
                const availabilityBadge = getAvailabilityBadge(
                  action.isAvailable,
                );
                const isDisconnected =
                  action.integrationStatus === "Disconnected";

                return (
                  <div
                    key={action.id}
                    className={`group relative flex items-start gap-3 p-4 sm:p-5 rounded-2xl border transition-all ${
                      !action.isAvailable
                        ? "bg-neutral-100/40 border-neutral-200"
                        : isSelected
                          ? "bg-neutral-100 border-secondary-500 shadow-xs ring-1 ring-secondary-500/30"
                          : "bg-neutral-50 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100/60"
                    }`}
                  >
                    <label
                      className={`flex flex-1 min-w-0 items-center gap-3.5 ${
                        action.isAvailable
                          ? "cursor-pointer"
                          : "cursor-not-allowed"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={!action.isAvailable}
                        onChange={() => handleToggleAction(action.id)}
                        aria-label={`Select ${action.name}`}
                        className="sr-only peer"
                      />

                      <span
                        aria-hidden="true"
                        className={`flex w-5 h-5 shrink-0 rounded-md items-center justify-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-secondary-500/40 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-neutral-50 ${
                          isSelected
                            ? "bg-secondary-500 text-secondary-50 shadow-xs"
                            : action.isAvailable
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
                        className={`flex w-9 h-9 rounded-xl items-center justify-center text-sm font-bold shrink-0 shadow-xs ${getIntegrationAvatarStyle(action.integrationName)}`}
                      >
                        {getIntegrationInitial(action.integrationName)}
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold tracking-tight ${
                              action.isAvailable
                                ? "text-neutral-900"
                                : "text-neutral-700"
                            }`}
                          >
                            {action.name}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-semibold ${availabilityBadge.className}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full ${availabilityBadge.dotClassName}`}
                            />
                            {availabilityBadge.label}
                          </span>
                        </span>

                        <span className="block text-xs text-neutral-700 leading-relaxed mt-1">
                          {action.description}
                        </span>

                        {action.integrationName && (
                          <span
                            className={`mt-2 inline-flex flex-wrap items-center gap-1.5 px-2 py-1 rounded-lg border text-xs ${
                              isDisconnected
                                ? "bg-wrong-50 border-wrong-200 text-wrong-800"
                                : "bg-neutral-100 border-neutral-200 text-neutral-600"
                            }`}
                          >
                            <Plug
                              aria-hidden="true"
                              className={`w-3.5 h-3.5 ${
                                isDisconnected
                                  ? "text-wrong-600"
                                  : "text-neutral-400"
                              }`}
                            />

                            <span
                              className={`font-medium ${
                                isDisconnected
                                  ? "text-wrong-900"
                                  : "text-neutral-800"
                              }`}
                            >
                              {action.integrationName}
                            </span>

                            {action.integrationStatus && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-neutral-300"
                                >
                                  ·
                                </span>
                                <span
                                  className={
                                    isDisconnected
                                      ? "font-medium text-wrong-700"
                                      : "text-neutral-700"
                                  }
                                >
                                  {action.integrationStatus}
                                </span>
                              </>
                            )}

                            {isDisconnected && (
                              <TriangleAlert
                                aria-hidden="true"
                                className="w-3.5 h-3.5 text-wrong-600"
                              />
                            )}
                          </span>
                        )}
                      </span>
                    </label>

                    <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
                      <span className="text-xs font-medium text-neutral-600">
                        Approval
                      </span>
                      <Switch
                        checked={action.requiresApproval}
                        disabled={!action.isAvailable}
                        onCheckedChange={() => handleToggleApproval(action.id)}
                        surface="light"
                        aria-label={`Require approval for ${action.name}`}
                      />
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

export default ActionsStep;
