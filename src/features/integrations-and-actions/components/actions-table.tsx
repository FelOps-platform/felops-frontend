"use client";

import { ChevronRight, Users } from "lucide-react";
import type {
  ActionAvailability,
  ActionItem,
  ActionSideEffect,
} from "../types";

const availabilityStyles: Record<ActionAvailability, string> = {
  enabled: "border-right-500/20 bg-right-500/10 text-right-800",
  disabled: "border-neutral-300 bg-neutral-200 text-neutral-700",
  unavailable: "border-wrong-500/20 bg-wrong-500/10 text-wrong-800",
};

const sideEffectStyles: Record<ActionSideEffect, string> = {
  read: "border-secondary-500/20 bg-secondary-500/10 text-secondary-700",
  write: "border-secondary2-500/20 bg-secondary2-500/10 text-secondary2-800",
};

const integrationStyles: Record<string, string> = {
  Shopify: "bg-right-900 text-white",
  Slack: "bg-secondary2-800 text-white",
  Salesforce: "bg-secondary-600 text-white",
  Gmail: "bg-error-800 text-white",
  Default: "bg-neutral-200 text-neutral-900",
};

function getIntegrationInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "A";
}

export function IntegrationBadge({ name }: { name: string }) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-xs ${integrationStyles[name] ?? integrationStyles.Default}`}
      aria-hidden="true"
    >
      {getIntegrationInitial(name)}
    </span>
  );
}

export function ActionsTable({
  items,
  onSelectAction,
}: {
  items: ActionItem[];
  onSelectAction: (item: ActionItem) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left">
          <caption className="sr-only">Workspace Actions</caption>
          <thead className="border-b border-neutral-200 bg-secondary-50">
            <tr className="text-sm font-medium text-neutral-700">
              <th scope="col" className="px-4 py-3.5">
                Action
              </th>
              <th scope="col" className="px-4 py-3.5">
                Integration
              </th>
              <th scope="col" className="px-4 py-3.5">
                Assigned Agents
              </th>
              <th scope="col" className="w-12 px-4 py-3.5">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-sm">
            {items.map((item) => (
              <tr
                key={item.toolKey}
                onClick={() => onSelectAction(item)}
                className="cursor-pointer text-secondary-950 transition-colors hover:bg-neutral-200/50 focus-within:bg-neutral-200/50"
              >
                <td className="px-4 py-4">
                  <div className="flex items-start gap-3">
                    <IntegrationBadge name={item.integrationName} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectAction(item);
                          }}
                          aria-label={`View details for ${item.name}`}
                          aria-haspopup="dialog"
                          className="cursor-pointer rounded-sm text-left font-semibold text-secondary-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50"
                        >
                          {item.name}
                        </button>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${sideEffectStyles[item.sideEffect]}`}
                        >
                          {item.sideEffect}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${availabilityStyles[item.availability]}`}
                        >
                          {item.availability}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 max-w-sm text-xs text-neutral-500">
                        {item.shortDescription}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <p className="font-medium text-neutral-800">
                    {item.integrationName}
                  </p>
                  <p className="mt-1 text-xs capitalize text-neutral-500">
                    {item.category}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <span className="inline-flex items-center gap-1.5 text-neutral-700">
                    <Users
                      className="h-4 w-4 text-neutral-500"
                      aria-hidden="true"
                    />
                    <span>{item.assignedAgentsCount}</span>
                  </span>
                </td>

                <td className="px-4 py-4">
                  <ChevronRight
                    className="ml-auto h-4 w-4 text-neutral-400"
                    aria-hidden="true"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
