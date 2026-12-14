import React from "react";
import { WORKFLOW_STEPS, type PreviewProps, type WorkflowStep, type WorkflowStepId } from "./workflowSteps";
import EventPreview from "./previews/EventPreview";
import UploadPreview from "./previews/UploadPreview";
import CuratePreview from "./previews/CuratePreview";
import GalleryPreview from "./previews/GalleryPreview";
import PublishPreview from "./previews/PublishPreview";
import TeamPreview from "./previews/TeamPreview";
import { cn } from "../../utils/cn";

export const PREVIEWS: Record<WorkflowStepId, React.FC<PreviewProps>> = {
  events: EventPreview,
  upload: UploadPreview,
  curate: CuratePreview,
  galleries: GalleryPreview,
  publish: PublishPreview,
  team: TeamPreview,
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Desktop sticky preview: chrome, six-segment progress and six crossfading panels. */
const WorkflowPreview: React.FC<{ steps?: readonly WorkflowStep[]; active: number }> = ({ steps = WORKFLOW_STEPS, active }) => (
  <div className="overflow-hidden rounded-sm border border-line bg-surface">
    <div className="flex h-11 items-center justify-between border-b border-line bg-canvas px-5">
      <div className="flex min-w-0 items-center gap-3">
        <span aria-live="polite" className="border border-primary/20 bg-primary-soft px-2 py-0.5 font-mono text-[11px] font-medium text-primary">
          STAGE {pad(active + 1)} / {pad(steps.length)}
        </span>
        <span className="truncate font-mono text-[11px] text-ink-muted">{steps[active].route}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Workflow progress"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={active + 1}
        className="flex items-center gap-1.5"
      >
        {steps.map((s, i) => (
          <span key={s.id} className={cn("h-1 w-5 transition-colors duration-300", i <= active ? "bg-primary" : "bg-line")} />
        ))}
      </div>
    </div>
    <div className="relative min-h-[420px] bg-surface p-6">
      {steps.map((s, i) => {
        const Preview = PREVIEWS[s.id];
        const on = i === active;
        return (
          <div
            key={s.id}
            role="tabpanel"
            id={`wf-panel-${s.id}`}
            aria-labelledby={`wf-tab-${s.id}`}
            aria-hidden={!on}
            inert={!on}
            data-active={on}
            className="stage-panel"
          >
            <Preview variant="desktop" />
          </div>
        );
      })}
    </div>
  </div>
);

export default WorkflowPreview;
