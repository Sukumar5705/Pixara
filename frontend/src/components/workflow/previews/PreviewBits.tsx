import React from "react";
import { IllustratedPhoto } from "../../brand/illustratedPhotos";
import { cn } from "../../../utils/cn";

/** A framed SVG scene at a fixed aspect ratio. */
export const Scene: React.FC<{ index: number; className?: string }> = ({ index, className }) => (
  <div className={cn("overflow-hidden bg-gridcell", className)}>
    <IllustratedPhoto index={index} />
  </div>
);

const TONES = {
  primary: "border-primary/20 bg-primary-soft text-primary",
  neutral: "border-line bg-gridcell text-ink-secondary",
  success: "border-success/30 bg-success-soft text-success",
  ink: "border-ink bg-ink text-white",
} as const;

export const MonoTag: React.FC<{ tone?: keyof typeof TONES; className?: string; children: React.ReactNode }> = ({
  tone = "primary",
  className,
  children,
}) => (
  <span className={cn("shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase", TONES[tone], className)}>
    {children}
  </span>
);

/** The white card every desktop preview sits in. */
export const PanelCard: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={cn("overflow-hidden rounded-sm border border-line bg-canvas", className)}>{children}</div>
);

export const PanelHead: React.FC<{ kicker: string; title: string; right?: React.ReactNode }> = ({ kicker, title, right }) => (
  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
    <div className="min-w-0">
      <span className="label block">{kicker}</span>
      <h3 className="truncate font-display text-[16px] font-bold">{title}</h3>
    </div>
    {right}
  </div>
);