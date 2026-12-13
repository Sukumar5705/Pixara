import React from "react";
import type { EventStatus } from "../../types/event";

interface EventStatusBadgeProps {
  status?: EventStatus;
  variant?: "card" | "page";
}

const labels: Record<EventStatus, string> = {
  draft: "Draft",
  active: "In progress",
  published: "Live",
};

/** Dot colour carries the status; the label carries the meaning. */
const dot: Record<EventStatus, string> = {
  draft: "bg-[#A39BA0]",
  active: "bg-[#B7822E]",
  published: "bg-[#2F7D6D]",
};

export const EventStatusBadge: React.FC<EventStatusBadgeProps> = ({
  status,
  variant = "page",
}) => {
  if (!status) return null;
  const onDark = variant === "card";

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium",
        onDark
          ? "rounded-full bg-black/40 px-2.5 py-1 text-white backdrop-blur-sm"
          : "text-[#5E565D]",
      ].join(" ")}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status] ?? dot.draft}`} />
      {labels[status] ?? status}
    </span>
  );
};
