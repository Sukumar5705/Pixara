import type { EventStatus } from "../../types/event";

/** Status is a mono tag. Green = live, petrol = being curated, grey = draft. */
export const STATUS_TAG: Record<EventStatus, { label: string; cls: string }> = {
  published: { label: "LIVE", cls: "bg-success-soft text-success border-success/30" },
  active: { label: "CURATE", cls: "bg-primary-soft text-primary border-primary/30" },
  draft: { label: "DRAFT", cls: "bg-gridcell text-ink-secondary border-line" },
};
