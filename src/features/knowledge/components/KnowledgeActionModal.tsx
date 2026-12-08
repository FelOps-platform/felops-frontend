"use client";

import {
  AlertCircle,
  AlertTriangle,
  Bot,
  Clock,
  Loader2,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { AssignedAgent, KnowledgeItem } from "../types";
import { formatKnowledgeErrorMessage } from "../mappers";
import { useKnowledgeDetail } from "../hooks/use-knowledge-detail";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export interface KnowledgeActionModalProps {
  workspaceId: string;
  isOpen: boolean;
  onClose: () => void;
  mode?: "availability" | "remove";
  item?: KnowledgeItem | null;
  onRequestRemove?: (id?: number) => void;
  onRemoveSource?: (id?: number) => void | Promise<void>;
  onRetryProcessing?: (id?: number) => void | Promise<void>;
  isRemoving?: boolean;
  isRetrying?: boolean;
}

interface AssignedAgentsSectionProps {
  title: string;
  agents: AssignedAgent[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  emptyMessage: string;
}

function AssignedAgentsSection({
  title,
  agents,
  isLoading,
  error,
  onRetry,
  emptyMessage,
}: AssignedAgentsSectionProps) {
  return (
    <div className="min-h-[76px] p-3.5 rounded-2xl bg-neutral-100 border border-neutral-300">
      <p className="text-xs font-semibold text-neutral-900 mb-2 flex items-center gap-1.5">
        <Bot className="w-4 h-4 text-secondary-600" />
        <span>{title}</span>
      </p>

      {isLoading ? (
        <p className="flex items-center gap-1.5 text-xs text-neutral-500">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Loading assigned Agents...</span>
        </p>
      ) : error ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-wrong-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="font-semibold underline underline-offset-2 hover:text-wrong-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : agents.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {agents.map((agent) => (
            <span
              key={agent.id}
              className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-neutral-200 text-neutral-900 border border-neutral-300"
            >
              {agent.name}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-neutral-500">{emptyMessage}</p>
      )}
    </div>
  );
}

export function KnowledgeActionModal({
  workspaceId,
  isOpen,
  onClose,
  mode,
  item,
  onRequestRemove,
  onRemoveSource,
  onRetryProcessing,
  isRemoving = false,
  isRetrying = false,
}: KnowledgeActionModalProps) {
  const detailSourceId =
    isOpen && item && item.availability !== "processing" ? item.id : null;

  const {
    detail,
    isLoading: isDetailLoading,
    error: detailError,
    reload: reloadDetail,
  } = useKnowledgeDetail(workspaceId, detailSourceId);

  if (!isOpen) return null;

  const isRemove = mode === "remove";
  const title = isRemove ? "Remove knowledge source?" : "Source Availability";

  const availability = item?.availability ?? "ready";
  const assignedAgents = detail?.assignedAgents ?? [];
  const assignedAgentsCount =
    detail?.assignedAgentsCount ?? item?.assignedAgentsCount ?? 0;

  const handleRemove = () => {
    onRemoveSource?.(item?.id);
  };

  const handleRetry = () => {
    onRetryProcessing?.(item?.id);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      surface="light"
      title={title}
      showCloseButton={!isRemoving && !isRetrying}
      closeDisabled={isRemoving || isRetrying}
    >
      <div className="space-y-6">
        {/* Modal Body: Remove mode */}
        {isRemove && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-wrong-50 border border-wrong-200 text-wrong-950">
              <AlertTriangle className="w-5 h-5 text-wrong-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm leading-relaxed">
                <p className="font-semibold text-wrong-900">Are you sure?</p>
                <p className="mt-0.5 text-wrong-800">
                  Removing{" "}
                  <span className="font-semibold">
                    {item?.name || "this source"}
                  </span>{" "}
                  will delete it permanently from Workspace Shared Knowledge.
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <AssignedAgentsSection
              title={
                isDetailLoading
                  ? "Checking assigned Agents..."
                  : `${assignedAgentsCount} assigned ${
                      assignedAgentsCount === 1 ? "Agent" : "Agents"
                    } will lose access:`
              }
              agents={assignedAgents}
              isLoading={isDetailLoading}
              error={detailError}
              onRetry={reloadDetail}
              emptyMessage="No Agents are currently assigned to this source."
            />
          </div>
        )}

        {/* Modal Body: Availability mode */}
        {!isRemove && (
          <div className="space-y-4">
            {availability === "failed" && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-wrong-50 border border-wrong-200 text-wrong-950">
                <AlertCircle className="w-5 h-5 text-wrong-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <p className="font-semibold text-wrong-900">
                    Source Unavailable
                  </p>
                  <p className="mt-0.5 text-wrong-800">
                    {formatKnowledgeErrorMessage(
                      detail?.errorMessage ?? item?.errorMessage,
                    )}
                  </p>
                </div>
              </div>
            )}

            {availability === "processing" && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-secondary2-50 border border-secondary2-200 text-secondary2-950">
                <Clock className="w-5 h-5 text-secondary2-600 shrink-0 mt-0.5 animate-pulse" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <p className="font-semibold text-secondary2-900">
                    Processing in progress
                  </p>
                  <p className="mt-0.5 text-secondary2-800">
                    This source is currently being vectorized and indexed. It
                    cannot be assigned to Agents until processing completes.
                  </p>
                </div>
              </div>
            )}

            {availability === "ready" && (
              <AssignedAgentsSection
                title={
                  isDetailLoading
                    ? "Checking assigned Agents..."
                    : `${assignedAgentsCount} Assigned ${
                        assignedAgentsCount === 1 ? "Agent" : "Agents"
                      }:`
                }
                agents={assignedAgents}
                isLoading={isDetailLoading}
                error={detailError}
                onRetry={reloadDetail}
                emptyMessage="No agents currently assigned to this knowledge source."
              />
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
          {isRemove ? (
            <div className="flex items-center justify-end gap-3 w-full">
              <Button
                variant="outline"
                surface="light"
                onClick={onClose}
                disabled={isRemoving || isRetrying}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                surface="light"
                onClick={handleRemove}
                isLoading={isRemoving}
                disabled={isRemoving || isRetrying}
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                <span>Remove source</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 w-full">
              {availability === "failed" ? (
                <Button
                  variant="outline"
                  surface="light"
                  onClick={handleRetry}
                  isLoading={isRetrying}
                  disabled={isRetrying || isRemoving}
                >
                  <RotateCw className="w-4 h-4 mr-1.5" />
                  <span>Retry processing</span>
                </Button>
              ) : (
                <div />
              )}
              <Button
                variant="danger"
                surface="light"
                onClick={() => onRequestRemove?.(item?.id)}
                disabled={isRemoving || isRetrying}
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                <span>Remove source</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default KnowledgeActionModal;
