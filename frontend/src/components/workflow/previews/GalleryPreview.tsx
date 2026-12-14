import React from "react";
import type { PreviewProps } from "../workflowSteps";
import { MonoTag, PanelCard, PanelHead, Scene } from "./PreviewBits";

const ROWS = [
  { title: "Napa Valley Harvest Wedding", slug: "napa-valley-harvest", count: 12, active: true, scene: 2 },
  { title: "Nordic Architecture Gala", slug: "nordic-architecture", count: 10, active: true, scene: 5 },
  { title: "Autumn Studio Lookbook", slug: "autumn-lookbook", count: 8, active: false, scene: 4 },
];

const GalleryPreview: React.FC<PreviewProps> = ({ variant }) => {
  const mobile = variant === "mobile";
  const rows = mobile ? ROWS.slice(0, 2) : ROWS;
  const list = (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.slug} className={`flex items-center gap-3 ${mobile ? "p-3" : "gap-4 p-4"} ${r.active ? "" : "opacity-75"}`}>
          <Scene index={r.scene} className={`shrink-0 border border-line ${mobile ? "h-10 w-12" : "h-14 w-20"}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-display text-[13px] font-semibold sm:text-[14px]">{r.title}</p>
              {!mobile && <MonoTag tone={r.active ? "success" : "neutral"}>{r.active ? "Active" : "Inactive"}</MonoTag>}
            </div>
            <p className="truncate font-mono text-[10px] text-ink-secondary sm:text-[11px]">
              /gallery/{r.slug} · {r.count} photographs{mobile ? ` · ${r.active ? "ACTIVE" : "INACTIVE"}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
  return mobile ? (
    <PanelCard>{list}</PanelCard>
  ) : (
    <PanelCard>
      <PanelHead kicker="Galleries" title="Published gallery index" />
      {list}
    </PanelCard>
  );
};

export default GalleryPreview;
