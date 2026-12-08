"use client";

import { StepperProgress } from "@/components/common/stepper-progress";

export interface KnowledgeStepperProps {
  currentStep: number;
  totalSteps?: number;
  onStepClick: (stepId: number) => void;
  disabled?: boolean;
}

export function KnowledgeStepper({
  currentStep,
  totalSteps = 3,
  onStepClick,
  disabled = false,
}: KnowledgeStepperProps) {
  return (
    <StepperProgress
      steps={totalSteps}
      currentStep={currentStep}
      onStepClick={onStepClick}
      orientation="horizontal"
      ariaLabel="Add Knowledge Progress"
      disabled={disabled}
    />
  );
}

export default KnowledgeStepper;
