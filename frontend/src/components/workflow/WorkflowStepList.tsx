import React from "react";
import type { WorkflowStep } from "./workflowSteps";
import { cn } from "../../utils/cn";

interface WorkflowStepListProps {
  steps: readonly WorkflowStep[];
  active: number;
  onSelect: (index: number, source: "click" | "keyboard") => void;
  stepRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Desktop tablist: six steps joined by a 1px connector. Controlled by WorkflowSection. */
const WorkflowStepList: React.FC<WorkflowStepListProps> = ({ steps, active, onSelect, stepRefs }) => {
  const move = (e: React.KeyboardEvent, i: number) => {
    const last = steps.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    onSelect(next, "keyboard");
    stepRefs.current[next]?.focus();
  };

  return (
    <div className="relative" role="tablist" aria-orientation="vertical" aria-label="Pixara workflow stages">
      <div aria-hidden="true" className="absolute bottom-6 left-[15px] top-6 w-px bg-line" />
      <div className="space-y-3 lg:space-y-6">
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.id}
              ref={(el) => { stepRefs.current[i] = el; }}
              type="button"
              role="tab"
              id={`wf-tab-${s.id}`}
              aria-selected={on}
              aria-controls={`wf-panel-${s.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => onSelect(i, "click")}
              onKeyDown={(e) => move(e, i)}
              className={cn(
                "group relative w-full rounded-sm border py-4 pl-11 pr-5 text-left transition-colors duration-200",
                on ? "border-primary bg-primary-soft/50" : "border-transparent hover:border-line hover:bg-surface"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute flex items-center justify-center rounded-full transition-all duration-200",
                  on
                    ? "left-[8px] top-[20px] h-[15px] w-[15px] border-2 border-primary bg-primary"
                    : "left-[9px] top-[21px] h-[13px] w-[13px] border border-line bg-canvas group-hover:border-primary"
                )}
              >
                {on && <span className="h-1.5 w-1.5 rounded-full bg-canvas" />}
              </span>
              <span className="mb-1 flex items-center justify-between">
                <span className={cn("font-mono text-[10px] font-medium uppercase tracking-[0.12em]", on ? "text-primary" : "text-ink-muted")}>
                  Step {pad(i + 1)} — {s.label}
                </span>
                <span className={cn("font-mono text-[11px] tabular-nums", on ? "text-primary" : "text-ink-muted")}>{pad(i + 1)}</span>
              </span>
              <span className="block font-display text-[18px] font-semibold text-ink">{s.title}</span>
              <span className="mt-1 block text-[13px] leading-[1.55] text-ink-secondary">{s.body}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowStepList;
