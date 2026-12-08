"use client";

import { useCallback, useEffect, useState } from "react";
import { getKnowledgeDetailAction } from "../actions";
import type { KnowledgeItemDetail } from "../types";

interface DetailResult {
  requestKey: string;
  detail: KnowledgeItemDetail | null;
  error: string | null;
}

/**
 * Loads the Knowledge source detail (assigned Agents, source URL, etc.) for
 * the action modal. Passing `null` as `sourceId` disables the request.
 */
export function useKnowledgeDetail(
  workspaceId: string,
  sourceId: number | null,
) {
  const [result, setResult] = useState<DetailResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const requestKey =
    sourceId === null ? null : `${workspaceId}:${sourceId}:${reloadKey}`;

  useEffect(() => {
    if (sourceId === null) return;

    let isActive = true;
    const key = `${workspaceId}:${sourceId}:${reloadKey}`;

    getKnowledgeDetailAction(workspaceId, sourceId)
      .then((response) => {
        if (!isActive) return;

        setResult(
          response.ok
            ? { requestKey: key, detail: response.data, error: null }
            : { requestKey: key, detail: null, error: response.error },
        );
      })
      .catch(() => {
        if (!isActive) return;

        setResult({
          requestKey: key,
          detail: null,
          error: "Unable to load the assigned Agents. Please try again.",
        });
      });

    return () => {
      isActive = false;
    };
  }, [workspaceId, sourceId, reloadKey]);

  const current =
    requestKey !== null && result?.requestKey === requestKey ? result : null;

  return {
    detail: current?.detail ?? null,
    error: current?.error ?? null,
    isLoading: requestKey !== null && current === null,
    reload,
  };
}
