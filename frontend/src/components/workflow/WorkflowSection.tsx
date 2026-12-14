import React, { useCallback, useEffect, useRef, useState } from "react";
import { WORKFLOW_STEPS } from "./workflowSteps";
import WorkflowStepList from "./WorkflowStepList";
import WorkflowPreview, { PREVIEWS } from "./WorkflowPreview";
import { useMediaQuery } from "../../hooks/useMediaQuery";

interface WorkflowSectionProps {
  id?: string;
  /** Mono eyebrow, e.g. "How Pixara works". */
  eyebrow: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const LOCK_MS = 700;

/**
 * "How Pixara works". Desktop: tablist + sticky preview, scroll-linked.
 * Mobile / tablet: six stacked steps, each with its own inline preview.
 * Owns all state; children are controlled.
 */
const WorkflowSection: React.FC<WorkflowSectionProps> = ({ id, eyebrow }) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const lockUntil = useRef(0);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback((index: number, source: "click" | "keyboard" | "scroll") => {
    if (source === "scroll") {
      if (performance.now() < lockUntil.current) return;
    } else {
      lockUntil.current = performance.now() + LOCK_MS;
    }
    setActive(index);
  }, []);

  useEffect(() => {
    if (!isDesktop || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = stepRefs.current.indexOf(entry.target as HTMLButtonElement);
          if (i >= 0) select(i, "scroll");
        }
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [isDesktop, select]);

  return (
    <section id={id} aria-labelledby="workflow-heading" className="scroll-mt-14 border-y border-line bg-canvas">
      <div className="mx-auto max-w-[1220px] px-4 py-10 md:px-8 lg:py-16">
        <header className="mb-8 grid gap-4 border-b border-line pb-6 lg:mb-12 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-10">
          <div className="space-y-3 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-block h-2 w-2 bg-primary" aria-hidden="true" />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary lg:text-[11px]">{eyebrow}</span>
            </div>
            <h2 id="workflow-heading" className="font-display text-[26px] font-bold leading-[1.15] tracking-[-0.02em] lg:text-[38px] lg:leading-[1.1]">
              Every event has a workflow.
              <br className="hidden lg:block" /> Pixara brings it together.
            </h2>
          </div>
          <p className="text-[14px] leading-[1.55] text-ink-secondary lg:col-span-5 lg:text-[15px] lg:leading-[1.6]">
            From creating an event to uploading photographs, curating selects and publishing a PIN-protected gallery, every stage stays connected in one place.
          </p>
        </header>

        {isDesktop ? (
          <div className="grid grid-cols-12 items-start gap-10">
            <div className="col-span-5">
              <WorkflowStepList steps={WORKFLOW_STEPS} active={active} onSelect={select} stepRefs={stepRefs} />
            </div>
            <div className="sticky top-20 col-span-7">
              <WorkflowPreview active={active} />
            </div>
          </div>
        ) : (
          <ol className="mx-auto max-w-[720px] space-y-8 md:max-w-none">
            {WORKFLOW_STEPS.map((s, i) => {
              const Preview = PREVIEWS[s.id];
              return (
                <li key={s.id} className={`space-y-3 md:grid md:grid-cols-2 md:gap-6 md:space-y-0 ${i > 0 ? "border-t border-line pt-6" : ""}`}>
                  <article className="space-y-3" aria-labelledby={`wf-m-${s.id}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-primary">
                        Step {pad(i + 1)} — {s.label}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-primary">
                        {pad(i + 1)} / {pad(WORKFLOW_STEPS.length)}
                      </span>
                    </div>
                    <h3 id={`wf-m-${s.id}`} className="font-display text-[18px] font-semibold">{s.title}</h3>
                    <p className="text-[13px] leading-[1.55] text-ink-secondary">{s.bodyShort}</p>
                  </article>
                  <div className="min-w-0"><Preview variant="mobile" /></div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
};

export default WorkflowSection;
