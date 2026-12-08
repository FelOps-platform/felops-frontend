"use client";

import Link from "next/link";
import { getWorkspacePath } from "@/features/workspaces/constants";
import { Button } from "@/components/ui/button";

interface KnowledgeFormFooterProps {
  workspaceId: string;
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  onNext: () => void;
  isNextDisabled?: boolean;
  isSubmitting?: boolean;
}

export function KnowledgeFormFooter({
  workspaceId,
  currentStep,
  totalSteps,
  onBack,
  onNext,
  isNextDisabled = false,
  isSubmitting = false,
}: KnowledgeFormFooterProps) {
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;
  const workspacePath = getWorkspacePath(workspaceId);

  return (
    <div className="flex justify-between items-center pt-6 mt-8 border-t border-neutral-200">
      {isFirstStep ? (
        isSubmitting ? (
          <Button variant="ghost" surface="light" disabled>
            Cancel
          </Button>
        ) : (
          <Link
            href={`${workspacePath}/knowledge`}
            className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
          >
            Cancel
          </Link>
        )
      ) : (
        <Button
          variant="ghost"
          surface="light"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Back
        </Button>
      )}

      <Button
        variant="primary"
        surface="light"
        onClick={onNext}
        disabled={isNextDisabled || isSubmitting}
        isLoading={isLastStep && isSubmitting}
      >
        {isLastStep
          ? isSubmitting
            ? "Adding Source..."
            : "Finish"
          : "Continue"}
      </Button>
    </div>
  );
}

export default KnowledgeFormFooter;
