import React from "react";
import type { EventStatus } from "../../types/event";
import { STATUS_TAG } from "./statusTag";

interface EventStatusBadgeProps {
  status?: EventStatus;
  /** kept for backwards compatibility with existing call sites */
  variant?: "card" | "page";
}

export const EventStatusBadge: React.FC<EventStatusBadgeProps> = ({ status }) => {
  const tag = STATUS_TAG[status ?? "draft"] ?? STATUS_TAG.draft;
  return (
    <span className={`inline-block whitespace-nowrap border px-1.5 py-0.5 font-mono text-[10px] font-medium ${tag.cls}`}>
      {tag.label}
    </span>
  );
};
