"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFormContext } from "react-hook-form";
import {
  AlertCircle,
  Bot,
  Database,
  FileText,
  Globe,
  Loader2,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";

import type { KnowledgeItem, KnowledgeType } from "@/features/knowledge";
import { getWorkspaceKnowledge } from "@/features/knowledge/service";
import { getWorkspacePath } from "@/features/workspaces/constants";
import { createAgentAction } from "../../actions";
import type { AgentFormData } from "../../schema";
import type { WorkspaceAction } from "../../types";
import { getWorkspaceActions } from "../../workspace-actions.mock";

interface ReviewStepProps {
  workspaceId: string;
  goToStep: (step: number) => void;
}

const TYPE_LABELS: Record<KnowledgeType, string> = {
  PDF: "Document",
  DOCX: "Document",
  TXT: "Document",
  URL: "URL",
};

const INT4_MAX = 2_147_483_647;

function parseSourceId(id: string): number | null {
  const numeric = Number(id);
  if (Number.isInteger(numeric) && numeric > 0 && numeric <= INT4_MAX) {
    return numeric;
  }

  // The Knowledge domain exposes string IDs while the Agent API expects
  // positive integer source IDs. Mock sources use a numeric suffix.
  const suffix = id.match(/(\d+)$/)?.[1];
  if (!suffix) return null;

  const value = Number(suffix);
  return Number.isInteger(value) && value > 0 && value <= INT4_MAX
    ? value
    : null;
}

function EditButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-lg border border-secondary-200 bg-secondary-50 px-2.5 py-1.5 text-xs font-semibold text-secondary-700 transition-colors hover:border-secondary-300 hover:bg-secondary-100 cursor-pointer"
    >
      <Pencil className="h-3.5 w-3.5" />
      Edit
    </button>
  );
}

function SectionSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-2 animate-pulse">
      <div className="h-14 rounded-xl bg-neutral-200/60" />
      <div className="h-14 rounded-xl bg-neutral-200/60" />
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  description,
  onEdit,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  onEdit: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-neutral-100 p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-50 text-secondary-600">
          {icon}
        </span>
        <div>
          <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
        </div>
      </div>
      <EditButton label={`Edit ${title}`} onClick={onEdit} />
    </div>
  );
}

export function ReviewStep({ workspaceId, goToStep }: ReviewStepProps) {
  const router = useRouter();
  const workspacePath = getWorkspacePath(workspaceId);
  const { watch, handleSubmit } = useFormContext<AgentFormData>();
  const values = watch();

  const [actions, setActions] = useState<WorkspaceAction[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(true);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadReviewDetails() {
      setIsLoadingDetails(true);
      setDetailsError(null);

      try {
        const [workspaceActions, workspaceKnowledge] = await Promise.all([
          getWorkspaceActions(workspaceId),
          getWorkspaceKnowledge(workspaceId),
        ]);

        if (isMounted) {
          setActions(workspaceActions);
          setKnowledge(workspaceKnowledge);
        }
      } catch {
        if (isMounted) {
          setDetailsError(
            "We couldn't load the selected Action and Knowledge details.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingDetails(false);
        }
      }
    }

    loadReviewDetails();

    return () => {
      isMounted = false;
    };
  }, [workspaceId]);

  const selectedActions = actions.filter((action) =>
    values.actionIds.includes(action.id),
  );

  const selectedKnowledge = knowledge.filter((item) =>
    values.knowledgeIds.includes(item.id),
  );

  const onSubmit = async (data: AgentFormData) => {
    setSubmitError(null);

    const sourceIds: number[] = [];

    for (const id of data.knowledgeIds) {
      const parsed = parseSourceId(id);

      if (parsed === null) {
        setSubmitError(
          "One or more selected Knowledge sources are invalid. Please go back to Configure Knowledge and reselect them.",
        );
        return;
      }

      sourceIds.push(parsed);
    }

    setIsSubmitting(true);

    try {
      const result = await createAgentAction(workspaceId, {
        name: data.name,
        instructions: data.instructions,
        toolKeys: data.actionIds,
        sourceIds,
      });

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      router.push(`${workspacePath}/agents`);
      router.refresh();
    } catch {
      setSubmitError(
        "Something went wrong while creating the agent. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalid = () => {
    setSubmitError(
      "Please complete the required Agent details before creating the agent.",
    );
    goToStep(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold tracking-tight text-neutral-900">
          Review & save
        </h2>
        <p className="mt-1 text-xs text-secondary-400">
          Confirm the Agent configuration before creating it.
        </p>
      </div>

      {detailsError && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-secondary2-200 bg-secondary2-50 p-3 text-xs text-secondary2-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="leading-relaxed">
            {detailsError} You can still create the Agent, or go back to review
            your selections.
          </p>
        </div>
      )}

      <div className="space-y-4">
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
          <SectionHeader
            icon={<Bot className="h-5 w-5" />}
            title="Basic information"
            description="Agent name and instructions"
            onEdit={() => goToStep(1)}
          />

          <div className="space-y-4 p-5 text-sm">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Agent name
              </span>
              <p className="mt-1 font-medium text-neutral-900">
                {values.name || "—"}
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Instructions
              </span>
              <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-800 sm:text-sm">
                {values.instructions || "—"}
              </p>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
          <SectionHeader
            icon={<Zap className="h-5 w-5" />}
            title="Workspace Actions"
            description={`${values.actionIds.length} selected`}
            onEdit={() => goToStep(2)}
          />

          <div className="p-5">
            {isLoadingDetails ? (
              <SectionSkeleton />
            ) : detailsError ? (
              <p className="text-sm text-neutral-500">
                Action details are unavailable right now.
              </p>
            ) : selectedActions.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No Actions selected. This Agent won&apos;t be able to use
                workspace Actions.
              </p>
            ) : (
              <ul className="space-y-2">
                {selectedActions.map((action) => (
                  <li
                    key={action.id}
                    className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {action.name}
                      </p>
                      {action.integrationName && (
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {action.integrationName}
                        </p>
                      )}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border px-2 py-0.5 text-xs font-semibold sm:self-auto ${
                        action.requiresApproval
                          ? "border-secondary2-200 bg-secondary2-50 text-secondary2-900"
                          : "border-right-200 bg-right-50 text-right-900"
                      }`}
                    >
                      {action.requiresApproval ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      )}
                      {action.requiresApproval
                        ? "Requires approval"
                        : "No approval required"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
          <SectionHeader
            icon={<Database className="h-5 w-5" />}
            title="Knowledge Sources"
            description={`${values.knowledgeIds.length} selected`}
            onEdit={() => goToStep(3)}
          />

          <div className="p-5">
            {isLoadingDetails ? (
              <SectionSkeleton />
            ) : detailsError ? (
              <p className="text-sm text-neutral-500">
                Knowledge source details are unavailable right now.
              </p>
            ) : selectedKnowledge.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No Knowledge sources selected. This Agent won&apos;t have access
                to workspace Knowledge.
              </p>
            ) : (
              <ul className="space-y-2">
                {selectedKnowledge.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-500 text-secondary-50">
                        {item.type === "URL" ? (
                          <Globe className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-900">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-neutral-500">
                          {item.source}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center rounded-lg border border-neutral-200 bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-800">
                      {TYPE_LABELS[item.type]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {submitError && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-wrong-200 bg-wrong-50 p-4 text-sm text-wrong-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-wrong-600" />
          <p className="leading-relaxed">{submitError}</p>
        </div>
      )}

      <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-6">
        <button
          type="button"
          onClick={() => goToStep(3)}
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          Back
        </button>

        <button
          type="button"
          onClick={handleSubmit(onSubmit, onInvalid)}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-right-600 px-6 py-2.5 text-sm font-bold text-secondary-950 shadow-sm transition-all hover:bg-right-500 hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? "Creating Agent..." : "Create Agent"}
        </button>
      </div>
    </div>
  );
}

export default ReviewStep;
