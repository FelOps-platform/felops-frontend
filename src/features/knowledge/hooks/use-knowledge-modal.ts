"use client";

import { useState, useCallback } from "react";

export type KnowledgeModalState =
  | { status: "closed" }
  | { status: "availability"; itemId: number }
  | { status: "remove"; itemId: number };

export function useKnowledgeModal() {
  const [modalState, setModalState] = useState<KnowledgeModalState>({
    status: "closed",
  });

  const openAvailabilityModal = useCallback((itemId: number) => {
    setModalState({ status: "availability", itemId });
  }, []);

  const openRemoveModal = useCallback((itemId: number) => {
    setModalState({ status: "remove", itemId });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ status: "closed" });
  }, []);

  return {
    modalState,
    openAvailabilityModal,
    openRemoveModal,
    closeModal,
  };
}
