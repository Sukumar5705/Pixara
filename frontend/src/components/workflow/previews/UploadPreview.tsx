import React from "react";
import { UploadCloud } from "lucide-react";
import type { PreviewProps } from "../workflowSteps";
import { PanelCard, PanelHead, Scene } from "./PreviewBits";

const FILES = [
  { name: "IMG_4012.JPG", size: "14.2 MB", scene: 0 },
  { name: "IMG_4014.JPG", size: "11.8 MB", scene: 1 },
  { name: "IMG_4018.JPG", size: "16.4 MB", scene: 2 },
  { name: "IMG_4021.JPG", size: "12.9 MB", scene: 3 },
];

const UploadPreview: React.FC<PreviewProps> = ({ variant }) => {
  const mobile = variant === "mobile";
  const files = mobile ? FILES.slice(0, 2) : FILES;
  const grid = (
    <div className={`grid grid-cols-3 gap-2 bg-surface ${mobile ? "p-3" : "gap-3 p-4"}`}>
      {files.map((f) => (
        <div key={f.name} className="min-w-0 border border-line bg-canvas p-1.5 sm:p-2">
          <Scene index={f.scene} className="mb-1.5 aspect-[4/3]" />
          <div className="flex items-center justify-between gap-1 font-mono text-[9px] sm:text-[10px]">
            <span className="truncate">{f.name}</span>
            {!mobile && <span className="shrink-0 text-primary">{f.size} · OK</span>}
          </div>
        </div>
      ))}
      <div className="min-w-0 border border-primary bg-primary-soft/40 p-1.5 sm:p-2">
        <div className="relative mb-1.5 aspect-[4/3] overflow-hidden bg-gridcell">
          <Scene index={4} className="h-full opacity-75" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-line"><div className="h-full w-[84%] bg-primary" /></div>
        </div>
        <div className="flex justify-between font-mono text-[9px] sm:text-[10px]">
          <span className="truncate">IMG_4025.JPG</span>
          <span className="font-semibold text-primary">84%</span>
        </div>
      </div>
      {!mobile && (
        <div className="flex min-h-[120px] flex-col items-center justify-center border border-dashed border-line bg-gridcell/60 p-2 text-center">
          <UploadCloud size={16} className="mb-1 text-ink-muted" />
          <span className="font-mono text-[10px]">IMG_4029.JPG</span>
          <span className="font-mono text-[10px] text-ink-muted">QUEUED</span>
        </div>
      )}
    </div>
  );
  if (mobile) {
    return (
      <PanelCard>
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 font-mono text-[10px]">
          <span className="truncate text-ink-muted">MAX 50 MB PER FILE</span>
          <span className="shrink-0 font-medium text-primary">3 / 4 UPLOADED</span>
        </div>
        {grid}
      </PanelCard>
    );
  }
  return (
    <PanelCard>
      <PanelHead
        kicker="JPEG · PNG · WebP · HEIC · max 50 MB per file"
        title="Upload photographs"
        right={<span className="font-mono text-[11px] font-medium tabular-nums text-primary">5 / 6 UPLOADED</span>}
      />
      {grid}
    </PanelCard>
  );
};

export default UploadPreview;
