"use client";

import { ErrorState } from "@/components/common/error-state";

interface AgentsErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function AgentsErrorState({
  message,
  onRetry,
}: AgentsErrorStateProps) {
  return (
    <ErrorState
      title="Agents couldn't be loaded"
      description={message}
      onRetry={onRetry}
    />
  );
}

export default AgentsErrorState;
