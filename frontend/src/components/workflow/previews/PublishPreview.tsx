import React from "react";
import type { PreviewProps } from "../workflowSteps";
import { PanelCard, Scene } from "./PreviewBits";

const PinBoxes: React.FC = () => (
  <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
    {Array.from({ length: 6 }, (_, i) => (
      <span key={i} className="flex h-10 items-center justify-center border border-line bg-canvas font-mono text-[16px] text-ink-muted">•</span>
    ))}
  </div>
);

const PublishPreview: React.FC<PreviewProps> = ({ variant }) => {
  if (variant === "mobile") {
    return (
      <PanelCard>
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5 font-mono text-[10px]">
          <span className="text-primary">PIN-PROTECTED LINK</span>
          <span className="text-ink-muted">6 DIGITS</span>
        </div>
        <div className="relative">
          <Scene index={2} className="h-28" />
          <div className="absolute inset-x-0 bottom-0 bg-ink/60 px-3 py-2">
            <span className="font-display text-[13px] font-bold text-white">Napa Valley Harvest · 12 photographs</span>
          </div>
        </div>
      </PanelCard>
    );
  }
  return (
    <div className="grid gap-4 xl:grid-cols-12">
      <PanelCard className="flex flex-col justify-between p-5 xl:col-span-5">
        <div className="space-y-2">
          <span className="label text-primary">Client PIN gate</span>
          <h3 className="font-display text-[16px] font-bold">Enter your access PIN</h3>
          <p className="text-[12px] leading-relaxed text-ink-secondary">
            Clients open the link and type the 6-digit PIN you sent. The PIN is shown once at publish; republish to issue a new one.
          </p>
        </div>
        <div className="my-5 space-y-3 border border-line bg-surface p-3.5">
          <PinBoxes />
          <div className="bg-primary py-2 text-center font-mono text-[11px] uppercase tracking-wider text-white">Unlock gallery</div>
        </div>
        <span className="font-mono text-[10px] text-ink-muted">Opens a private gallery on its own link</span>
      </PanelCard>
      <PanelCard className="xl:col-span-7">
        <div className="relative border-b border-line">
          <Scene index={2} className="h-40" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-ink/60 px-4 py-3 text-white">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-white/80">Private gallery</span>
              <h4 className="font-display text-[16px] font-bold">Napa Valley Harvest Wedding</h4>
            </div>
            <span className="font-mono text-[10px]">12 PHOTOGRAPHS</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 bg-surface p-3">
          {[0, 3, 5].map((s) => (
            <Scene key={s} index={s} className="aspect-square border border-line" />
          ))}
        </div>
      </PanelCard>
    </div>
  );
};

export default PublishPreview;
