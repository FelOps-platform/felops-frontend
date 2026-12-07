import type { ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCode,
  FileText,
  Globe,
} from "lucide-react";
import type { KnowledgeAvailability, KnowledgeType } from "../types";
import { formatKnowledgeDate } from "../mappers";

export function getTypeIcon(type: KnowledgeType) {
  switch (type) {
    case "pdf":
    case "docx":
      return <FileText className="w-4 h-4 text-secondary-500" />;
    case "url":
      return <Globe className="w-4 h-4 text-secondary-500" />;
    default:
      return <FileCode className="w-4 h-4 text-secondary-500" />;
  }
}

interface AvailabilityConfig {
  label: string;
  bg: string;
  icon: ReactNode;
}

const AVAILABILITY_CONFIG: Record<
  KnowledgeAvailability,
  AvailabilityConfig
> = {
  ready: {
    label: "Ready",
    bg: "bg-right-100 text-right-950 border-right-400",
    icon: <CheckCircle2 className="w-3 h-3 text-right-700" />,
  },
  processing: {
    label: "Processing",
    bg: "bg-secondary2-200 text-secondary2-950 border-secondary2-400",
    icon: <Clock className="w-3 h-3 text-secondary2-700 animate-pulse" />,
  },
  failed: {
    label: "Failed",
    bg: "bg-wrong-200 text-wrong-950 border-wrong-400",
    icon: <AlertCircle className="w-3 h-3 text-wrong-700" />,
  },
};

export function getAvailabilityBadge(availability: KnowledgeAvailability) {
  const config = AVAILABILITY_CONFIG[availability];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border ${config.bg}`}
    >
      {config.icon}
      <span>{config.label}</span>
    </span>
  );
}

export { formatKnowledgeDate as formatDate };
