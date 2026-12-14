import React from "react";
import { Check, Minus } from "lucide-react";
import type { PreviewProps } from "../workflowSteps";
import { MonoTag, PanelCard, Scene } from "./PreviewBits";

const CARDS = [
  { id: "FRM_012", scene: 0, selected: true },
  { id: "FRM_013", scene: 1, selected: false },
  { id: "FRM_014", scene: 3, selected: true },
];

const CuratePreview: React.FC<PreviewProps> = ({ variant }) => {
  const mobile = variant === "mobile";
  const cards = mobile ? CARDS.slice(0, 2) : CARDS;
  return (
    <PanelCard>
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5 sm:px-5 sm:py-3">
        {mobile ? (
          <>
            <MonoTag>Selected: 4</MonoTag>
            <span className="font-mono text-[10px] text-ink-muted">TOTAL: 12</span>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="bg-ink px-2.5 py-1 text-white">ALL (12)</span>
            <span className="border border-primary/20 bg-primary-soft px-2.5 py-1 text-primary">SELECTED (4)</span>
            <span className="border border-line bg-surface px-2.5 py-1 text-ink-muted">UNSELECTED (8)</span>
          </div>
        )}
      </div>
      <div className={`grid gap-2 bg-surface p-3 ${mobile ? "grid-cols-2" : "grid-cols-3 gap-3 p-4"}`}>
        {cards.map((c) => (
          <div key={c.id} className={`relative bg-canvas ${c.selected ? "border-2 border-primary" : "border border-line opacity-70"}`}>
            <Scene index={c.scene} className="aspect-[4/3]" />
            <span
              className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center ${
                c.selected ? "bg-primary text-white" : "border border-line bg-canvas/90 text-ink-muted"
              }`}
              aria-hidden="true"
            >
              {c.selected ? <Check size={12} strokeWidth={3} /> : <Minus size={12} />}
            </span>
            {!mobile && (
              <div className="flex items-center justify-between border-t border-line px-2.5 py-1.5 font-mono text-[10px]">
                <span>{c.id}</span>
                <span className={c.selected ? "font-semibold text-primary" : "text-ink-muted"}>{c.selected ? "SELECTED" : "SKIPPED"}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {!mobile && (
        <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[11px]">
          <span className="text-ink-secondary">Mark the frames you want to deliver.</span>
          <span className="font-semibold tabular-nums text-primary">4 / 12 SELECTED</span>
        </div>
      )}
    </PanelCard>
  );
};

export default CuratePreview;
