"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  ArrowUpRight,
  RefreshCw,
  ShieldAlert,
  TriangleAlert,
  X,
} from "lucide-react";
import { Skeleton } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getWorkspaceActionDetailsAction } from "../actions";
import type {
  ActionAvailability,
  ActionDetails,
  ActionSideEffect,
} from "../types";
import { IntegrationBadge } from "./actions-table";

interface ActionDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  actionToolKey?: string;
}

interface DetailResult {
  requestKey: string;
  detail: ActionDetails | null;
  error: string | null;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const availabilityStyles: Record<ActionAvailability, string> = {
  enabled: "border-right-500/20 bg-right-500/10 text-right-800",
  disabled: "border-neutral-300 bg-neutral-200 text-neutral-700",
  unavailable: "border-wrong-500/20 bg-wrong-500/10 text-wrong-800",
};

const sideEffectStyles: Record<ActionSideEffect, string> = {
  read: "border-secondary-500/20 bg-secondary-500/10 text-secondary-700",
  write: "border-secondary2-500/20 bg-secondary2-500/10 text-secondary2-800",
};

function getAgentInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

function AvailabilityBadge({
  availability,
}: {
  availability: ActionAvailability;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${availabilityStyles[availability]}`}
    >
      {availability}
    </span>
  );
}

function SideEffectBadge({ sideEffect }: { sideEffect: ActionSideEffect }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${sideEffectStyles[sideEffect]}`}
    >
      {sideEffect}
    </span>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="shrink-0 text-xs font-medium text-neutral-600">{label}</dt>
      <dd className="min-w-0 text text-sm font-medium text-neutral-900">
        {children}
      </dd>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Action details"
      className="space-y-6"
    >
      <div className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-100/60 p-4">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-100/60 p-4">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>

      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-100/60 p-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-full" />
        </div>
      </div>
    </div>
  );
}

function DetailsError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100/60 px-5 py-10 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-wrong-50 text-wrong-600"
      >
        <AlertCircle className="h-5 w-5" />
      </span>
      <p className="text-sm font-semibold text-neutral-900">
        Unable to load Action details
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-neutral-500">
        {message}
      </p>
      <Button
        variant="outline"
        surface="light"
        size="sm"
        onClick={onRetry}
        className="mt-4"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Retry
      </Button>
    </div>
  );
}

function DetailsContent({ detail }: { detail: ActionDetails }) {
  const generalId = useId();
  const agentsId = useId();
  const availabilityId = useId();
  const agents = detail.assignedAgents;
  const isUnavailable = detail.availability === "unavailable";

  const handleAvailabilityToggle = () => {
    // TODO: Wire the PUT /availability call once the backend has data and the temporary mock is removed.
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby={generalId}>
        <h3 id={generalId} className="text-sm font-bold text-neutral-900">
          General Information
        </h3>
        <dl className="mt-3 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-neutral-100/60 px-4">
          <InfoRow label="Action Name">{detail.name}</InfoRow>
          <InfoRow label="Short Description">
            <span className="font-normal text-neutral-700">
              {detail.shortDescription || "No description provided."}
            </span>
          </InfoRow>
          <InfoRow label="Integration Name">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-sm font-medium text-secondary-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <span>{detail.integrationName}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </InfoRow>
          <InfoRow label="Type">
            <SideEffectBadge sideEffect={detail.sideEffect} />
          </InfoRow>
          <InfoRow label="Workspace Availability">
            <AvailabilityBadge availability={detail.availability} />
          </InfoRow>
        </dl>
      </section>

      <section aria-labelledby={agentsId}>
        <h3 id={agentsId} className="text-sm font-bold text-neutral-900">
          Agent Usage
        </h3>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-neutral-100/60 p-4">
          <p className="text-xs font-medium text-neutral-600">
            {agents.length === 0
              ? "No assigned agents to this Agent"
              : `${agents.length} assigned ${
                  agents.length === 1 ? "Agent" : "Agents"
                }`}
          </p>

          {agents.length > 0 ? (
            <ul className="mt-3 divide-y divide-neutral-200">
              {agents.map((agent) => (
                <li
                  key={agent.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-secondary-500/20 bg-secondary-500/10 text-xs font-bold text-secondary-700"
                    >
                      {getAgentInitials(agent.name)}
                    </span>
                    <span className="truncate text-sm font-medium text-neutral-900">
                      {agent.name}
                    </span>
                  </div>

                  {agent.requiresApproval ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-secondary2-500/20 bg-secondary2-500/10 px-2 py-0.5 text-[11px] font-medium text-secondary2-800">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      Requires approval
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <section aria-labelledby={availabilityId}>
        <h3 id={availabilityId} className="text-sm font-bold text-neutral-900">
          Availability
        </h3>
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-neutral-100/60 p-4">
          <div className="flex items-center justify-between gap-4">
            <AvailabilityBadge availability={detail.availability} />
            <Switch
              checked={detail.enabled}
              onCheckedChange={handleAvailabilityToggle}
              disabled={isUnavailable}
              surface="light"
              aria-label={`Toggle availability for ${detail.name}`}
            />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-neutral-600">
            Controls whether this Action is available to Agents in this
            Workspace
          </p>

          {isUnavailable ? (
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-secondary2-200 bg-secondary2-50 p-4 text-secondary2-950">
              <TriangleAlert
                className="mt-0.5 h-5 w-5 shrink-0 text-secondary2-600"
                aria-hidden="true"
              />
              <div className="text-xs leading-relaxed">
                <p className="font-medium text-secondary2-900">
                  Action unavailable — Set must be reconnected before this
                  Action can be enabled.
                </p>
                <button
                  type="button"
                  className="mt-1.5 cursor-pointer rounded-sm font-semibold text-secondary2-900 underline underline-offset-2 hover:text-secondary2-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary2-500"
                >
                  View Integration
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export function ActionDetailsDrawer({
  open,
  onClose,
  workspaceId,
  actionToolKey,
}: ActionDetailsDrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [result, setResult] = useState<DetailResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const requestKey =
    open && actionToolKey
      ? `${workspaceId}:${actionToolKey}:${reloadKey}`
      : null;

  useEffect(() => {
    if (requestKey === null || !actionToolKey) return;

    let isActive = true;

    getWorkspaceActionDetailsAction(workspaceId, actionToolKey)
      .then((response) => {
        if (!isActive) return;

        setResult(
          response.ok
            ? { requestKey, detail: response.data, error: null }
            : { requestKey, detail: null, error: response.error },
        );
      })
      .catch(() => {
        if (!isActive) return;

        setResult({
          requestKey,
          detail: null,
          error: "Unable to load the Action details. Please try again.",
        });
      });

    return () => {
      isActive = false;
    };
  }, [workspaceId, actionToolKey, requestKey]);

  const current =
    requestKey !== null && result?.requestKey === requestKey ? result : null;
  const detail = current?.detail ?? null;
  const error = current?.error ?? null;
  const isLoading = requestKey !== null && current === null;

  const retry = useCallback(() => {
    setReloadKey((currentKey) => currentKey + 1);
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !panelRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      (closeButtonRef.current ?? panelRef.current)?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [open, handleKeyDown]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label="Close action details"
        className={`absolute inset-0 cursor-default bg-secondary-950/70 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={detail ? titleId : undefined}
        aria-label={detail ? undefined : "Action details"}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col rounded-l-3xl border-l border-neutral-200 bg-neutral-50 text-neutral-900 shadow-2xl transition-[transform,visibility] duration-300 ease-out focus:outline-none ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {detail ? (
          <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-6 py-5">
            <div className="flex min-w-0 items-center gap-3">
              <IntegrationBadge name={detail.integrationName} />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Action details
                </p>
                <h2
                  id={titleId}
                  className="mt-0.5 truncate text-lg font-bold tracking-tight text-neutral-900"
                >
                  {detail.name}
                </h2>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close action details"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {isLoading ? (
            <DetailsSkeleton />
          ) : error ? (
            <DetailsError message={error} onRetry={retry} />
          ) : detail ? (
            <DetailsContent detail={detail} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
