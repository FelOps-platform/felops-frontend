import { Ban, CircleCheck, Layers, TriangleAlert } from "lucide-react";
import type { ActionsStats } from "../types";

export function ActionsStatsCards({ stats }: { stats: ActionsStats }) {
  const items = [
    {
      label: "Total",
      value: stats.total,
      icon: <Layers className="h-6 w-6" aria-hidden="true" />,
      tone: "border-secondary-500/20 bg-secondary-500/10 text-secondary-600",
    },
    {
      label: "Enabled",
      value: stats.enabled,
      icon: <CircleCheck className="h-6 w-6" aria-hidden="true" />,
      tone: "border-right-500/20 bg-right-500/10 text-right-800",
    },
    {
      label: "Disabled",
      value: stats.disabled,
      icon: <Ban className="h-6 w-6" aria-hidden="true" />,
      tone: "border-secondary2-500/20 bg-secondary2-500/10 text-secondary2-800",
    },
    {
      label: "Unavailable",
      value: stats.unavailable,
      icon: <TriangleAlert className="h-6 w-6" aria-hidden="true" />,
      tone: "border-neutral-200 bg-neutral-200/70 text-neutral-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex min-h-[96px] items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5"
        >
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${item.tone}`}
          >
            {item.icon}
          </span>
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-none tracking-tight text-neutral-900">
              {item.value}
            </p>
            <p className="mt-1.5 text-xs font-medium text-neutral-500">
              {item.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
