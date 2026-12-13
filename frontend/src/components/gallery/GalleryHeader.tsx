import React from "react";

interface GalleryHeaderProps {
  title: string;
  description?: string;
  photoCount: number;
}

/** Compact title block. The photographs start immediately below it. */
const GalleryHeader: React.FC<GalleryHeaderProps> = ({ title, description, photoCount }) => (
  <section className="border-b border-ink pb-5 pt-8">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight sm:text-[36px]">{title}</h1>
        {description && <p className="mt-2 max-w-[640px] text-[13px] leading-relaxed text-ink-secondary">{description}</p>}
      </div>
      <p className="meta shrink-0 uppercase tabular-nums">
        {photoCount.toLocaleString()} {photoCount === 1 ? "photograph" : "photographs"}
      </p>
    </div>
  </section>
);

export default GalleryHeader;
