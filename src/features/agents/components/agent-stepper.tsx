"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { StepperProgress } from "@/components/common/stepper-progress";
import { getWorkspacePath } from "@/features/workspaces/constants";
import { checkAgentNameAction } from "../actions";
import {
  AGENT_NAME_TAKEN_MESSAGE,
  STEPS,
  agentFormSchema,
  type AgentFormData,
} from "../schema";
import { StepperNavigation } from "./stepper-navigation";
import { BasicInfoStep } from "./steps/basic-info-step";
import { ActionsStep } from "./steps/actions-step";
import { KnowledgeStep } from "./steps/knowledge-step";
import { ReviewStep } from "./steps/review-step";

export interface AgentStepperFormProps {
  workspaceId: string;
}

export function AgentStepperForm({ workspaceId }: AgentStepperFormProps) {
  const workspacePath = getWorkspacePath(workspaceId);
  const [currentStep, setCurrentStep] = useState(1);
  const [isCheckingName, setIsCheckingName] = useState(false);

  const methods = useForm<AgentFormData>({
    resolver: zodResolver(agentFormSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      name: "",
      instructions: "",
      actionIds: [],
      actions: [],
      knowledgeIds: [],
      knowledge: [],
    },
  });

  const handleNext = async () => {
    const currentStepConfig = STEPS.find((step) => step.id === currentStep);

    if (currentStepConfig?.fields && currentStepConfig.fields.length > 0) {
      const isValid = await methods.trigger(currentStepConfig.fields);
      if (!isValid) return;
    }

    if (currentStep === 1) {
      const name = methods.getValues("name").trim();
      setIsCheckingName(true);

      try {
        const result = await checkAgentNameAction(workspaceId, name);

        if (!result.ok) {
          methods.setError("name", {
            type: "manual",
            message: result.error,
          });
          return;
        }

        if (!result.available) {
          methods.setError("name", {
            type: "manual",
            message: AGENT_NAME_TAKEN_MESSAGE,
          });
          return;
        }

        methods.clearErrors("name");
      } finally {
        setIsCheckingName(false);
      }
    }

    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const goToStep = (stepId: number) => {
    if (stepId >= 1 && stepId <= STEPS.length) {
      setCurrentStep(stepId);
    }
  };

  const handleStepClick = (stepId: number) => {
    if (stepId < currentStep) {
      goToStep(stepId);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <BasicInfoStep workspaceId={workspaceId} />;
      case 2:
        return <ActionsStep workspaceId={workspaceId} />;
      case 3:
        return <KnowledgeStep workspaceId={workspaceId} />;
      case 4:
        return (
          <ReviewStep workspaceId={workspaceId} goToStep={goToStep} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8 pb-5">
        <div className="flex items-center gap-3.5">
          <Link
            href={`${workspacePath}/agents`}
            className="w-10 h-10 rounded-xl   bg-secondary-50 flex items-center justify-center text-secondary-950 hover:bg-secondary-900 hover:text-secondary-50 transition-all shadow-xs cursor-pointer"
            title="Back to Agents"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={5.5} />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-50 tracking-tight">
              Create New Agent
            </h1>
            <p className="text-xs text-secondary-100 mt-0.5">
              Step {currentStep} of {STEPS.length} —{" "}
              {STEPS[currentStep - 1]?.title}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="hidden  lg:block lg:col-span-4">
          <StepperProgress
            steps={STEPS}
            currentStep={currentStep}
            onStepClick={handleStepClick}
            orientation="vertical"
            ariaLabel="Agent Creation Progress"
          />
        </div>

        <FormProvider {...methods}>
          <div className="lg:col-span-8 bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-8">
            <form onSubmit={(e) => e.preventDefault()}>
              {renderStepContent()}

              {/* Navigation Action Buttons */}
              {currentStep < STEPS.length && (
                <StepperNavigation
                  currentStep={currentStep}
                  totalSteps={STEPS.length}
                  onBack={handleBack}
                  onNext={handleNext}
                  isSubmitting={isCheckingName}
                />
              )}
            </form>
          </div>
        </FormProvider>
      </div>
    </div>
  );
}

export default AgentStepperForm;
