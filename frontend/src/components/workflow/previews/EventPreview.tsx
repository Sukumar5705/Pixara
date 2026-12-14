import React from "react";
import type { PreviewProps } from "../workflowSteps";
import { MonoTag, PanelCard, PanelHead, Scene } from "./PreviewBits";

const ROWS: Array<[string, string]> = [
  ["Created", "13 NOV 2026"],
  ["Photographs", "12"],
  ["Assigned team", "Meera Iyer, Arjun Nair"],
];

const EventPreview: React.FC<PreviewProps> = ({ variant }) => {
  if (variant === "mobile") {
    return (
      <PanelCard>
        <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
          <span className="min-w-0 truncate font-display text-[13px] font-semibold">Napa Valley Harvest Wedding</span>
          <MonoTag>Curate</MonoTag>
        </div>
        <Scene index={2} className="aspect-[16/9]" />
        <dl className="grid grid-cols-2 gap-2 border-t border-line px-3.5 py-2.5 font-mono text-[10px]">
          <div><dt className="text-ink-muted">CREATED</dt><dd>13 NOV 2026</dd></div>
          <div><dt className="text-ink-muted">PHOTOGRAPHS</dt><dd className="tnum">12</dd></div>
        </dl>
      </PanelCard>
    );
  }
  return (
    <PanelCard>
      <PanelHead kicker="Event" title="Napa Valley Harvest Wedding" right={<MonoTag>Curate</MonoTag>} />
      <div className="grid grid-cols-12">
        <div className="relative col-span-7 border-r border-line">
          <Scene index={2} className="aspect-[16/10]" />
          <span className="absolute bottom-2.5 left-2.5 bg-ink/85 px-2 py-0.5 font-mono text-[10px] text-white">COVER FRAME</span>
        </div>
        <dl className="col-span-5 space-y-3 p-4">
          {ROWS.map(([k, v]) => (
            <div key={k} className="border-b border-line pb-2 last:border-0">
              <dt className="label">{k}</dt>
              <dd className="mt-0.5 text-[13px] font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="border-t border-line bg-surface px-5 py-3 text-[12px] text-ink-secondary">
        Description, status and team assignments are edited from the event page.
      </p>
    </PanelCard>
  );
};

export default EventPreview;
