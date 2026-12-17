import { Ban, CircleCheck, Layers, TriangleAlert } from "lucide-react";
import type { ActionsStats } from "../types";

export function ActionsStatsCards({ stats }: { stats: ActionsStats }) {
  const items = [
    {
      label: "Total",
      value: stats.total,
      icon: <Layers className="h-5 w-5" aria-hidden="true" />,
      tone: "bg-secondary-500/10 text-secondary-600",
    },
    {
      label: "Enabled",
      value: stats.enabled,
      icon: <CircleCheck className="h-5 w-5" aria-hidden="true" />,
      tone: "bg-right-500/10 text-right-800",
    },
    {
      label: "Disabled",
      value: stats.disabled,
      icon: <Ban className="h-5 w-5" aria-hidden="true" />,
      tone: "bg-neutral-200/70 text-neutral-600",
    },
    {
      label: "Unavailable",
      value: stats.unavailable,
      icon: <TriangleAlert className="h-5 w-5" aria-hidden="true" />,
      tone: "bg-secondary2-500/10 text-secondary2-800",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
          >
            {item.icon}
          </span>
          <div>
            <p className="text-xl font-bold text-neutral-900">{item.value}</p>
            <p className="text-xs text-neutral-500">{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
