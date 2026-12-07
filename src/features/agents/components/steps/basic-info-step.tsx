"use client";

import { useFormContext } from "react-hook-form";

import { checkAgentNameAction } from "../../actions";
import {
  AGENT_NAME_TAKEN_MESSAGE,
  type AgentFormData,
} from "../../schema";

interface BasicInfoStepProps {
  workspaceId: string;
}

export function BasicInfoStep({ workspaceId }: BasicInfoStepProps) {
  const {
    register,
    formState: { errors },
    getValues,
    setError,
    clearErrors,
  } = useFormContext<AgentFormData>();

  const handleNameBlur = async () => {
    const name = getValues("name").trim();

    if (!name) return;

    const result = await checkAgentNameAction(workspaceId, name);

    if (!result.ok) {
      setError("name", { type: "manual", message: result.error });
      return;
    }

    if (!result.available) {
      setError("name", {
        type: "manual",
        message: AGENT_NAME_TAKEN_MESSAGE,
      });
      return;
    }

    clearErrors("name");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-neutral-900 tracking-tight">
          Basic information
        </h2>
        <p className="text-xs text-secondary-400 mt-1">
          Give the Agent an unique name and describe how it should work.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="agent-name"
            className="block text-xs font-semibold text-neutral-900"
          >
            Agent name <span className="text-secondary-500">*</span>
          </label>
          <input
            id="agent-name"
            type="text"
            placeholder="e.g. Technical Support"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "agent-name-error" : undefined}
            {...register("name", {
              onChange: () => {
                if (errors.name) clearErrors("name");
              },
              onBlur: () => {
                void handleNameBlur();
              },
            })}
            className={`w-full px-4 py-2.5 text-sm rounded-xl transition-all placeholder:text-neutral-400 bg-neutral-50 border text-neutral-900 focus:outline-none focus:ring-2 ${
              errors.name
                ? "border-wrong-500 bg-wrong-500/5 focus:border-wrong-500 focus:ring-wrong-500/20"
                : "border-neutral-300 hover:border-neutral-400 focus:border-secondary-500 focus:ring-secondary-500/20"
            }`}
          />
          {errors.name ? (
            <p
              id="agent-name-error"
              className="text-xs font-medium text-wrong-500 mt-1"
            >
              {String(errors.name.message)}
            </p>
          ) : (
            <p className="text-xs text-secondary-500 mt-1">
              Use a name that reflects the Agent&apos;s primary role or
              responsibility.
            </p>
          )}
        </div>

        {/* Instructions Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="agent-instructions"
            className="block text-xs font-semibold text-neutral-900"
          >
            Instructions <span className="text-secondary-500">*</span>
          </label>
          <textarea
            id="agent-instructions"
            rows={5}
            placeholder="e.g. You are a customer onboarding agent. Help new clients set up their accounts and answer billing questions. Never issue refunds escalate those to a manager, and ask for clarification if the account tier is missing."
            aria-invalid={Boolean(errors.instructions)}
            aria-describedby={
              errors.instructions ? "agent-instructions-error" : undefined
            }
            {...register("instructions", {
              onChange: () => {
                if (errors.instructions) clearErrors("instructions");
              },
            })}
            className={`w-full px-4 py-3 text-sm rounded-xl transition-all placeholder:text-neutral-400 bg-neutral-50 border text-neutral-900 resize-none leading-relaxed focus:outline-none focus:ring-2 ${
              errors.instructions
                ? "border-wrong-500 bg-wrong-500/5 focus:border-wrong-500 focus:ring-wrong-500/20"
                : "border-neutral-300 hover:border-neutral-400 focus:border-secondary-500 focus:ring-secondary-500/20"
            }`}
          />
          {errors.instructions && (
            <p
              id="agent-instructions-error"
              className="text-xs font-medium text-wrong-500 mt-1"
            >
              {String(errors.instructions.message)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default BasicInfoStep;
