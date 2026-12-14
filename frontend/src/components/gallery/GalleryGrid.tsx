import React, { useState } from "react";
import type { GalleryPhoto } from "../../types/gallery";

export type GalleryLayout = "masonry" | "uniform";

interface GalleryGridProps {
  photos: GalleryPhoto[];
  onPhotoClick: (index: number) => void;
  layout?: GalleryLayout;
}

const SkeletonCard: React.FC = () => (
  <div className="relative aspect-[4/3] overflow-hidden bg-gridcell">
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  </div>
);

const Tile: React.FC<{
  photo: GalleryPhoto;
  index: number;
  uniform: boolean;
  onOpen: (i: number) => void;
}> = ({ photo, index, uniform, onOpen }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <figure className={uniform ? "m-0" : "mb-4 break-inside-avoid"}>
      <button
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`Open photo: ${photo.originalName}`}
        className={[
          "group crop lift relative block w-full cursor-zoom-in overflow-hidden border border-line bg-gridcell",
          uniform ? "aspect-[4/3]" : "min-h-[120px]",
        ].join(" ")}
      >
        <img
          src={photo.url}
          alt={photo.originalName}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={[
            "zoom w-full transition-[opacity,transform] duration-700",
            uniform ? "h-full object-cover" : "h-auto",
            loaded ? "opacity-100" : "opacity-0 scale-105",
          ].join(" ")}
        />
      </button>
      <figcaption className="mt-1.5 flex justify-between gap-2 font-mono text-[10px] text-ink-muted">
        <span className="truncate">{photo.originalName}</span>
        <span className="shrink-0 tabular-nums">{String(index + 1).padStart(3, "0")}</span>
      </figcaption>
    </figure>
  );
};

/** Photographs on a white sheet, each captioned with its file identifier. */
const GalleryGrid: React.FC<GalleryGridProps> = ({ photos, onPhotoClick, layout = "masonry" }) => {
  if (photos.length === 0) {
    return (
      <div className="border border-dashed border-line px-6 py-20 text-center">
        <p className="text-[14px] font-semibold">No photographs yet</p>
        <p className="mx-auto mt-1 max-w-[320px] text-[13px] leading-relaxed text-ink-secondary">
          Your photographer hasn't added any photos to this gallery. Check back soon.
        </p>
      </div>
    );
  }

  const uniform = layout === "uniform";

  return (
    <div
      className={
        uniform
          ? "grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 xl:grid-cols-4"
          : "columns-2 gap-3 md:columns-3 xl:columns-4"
      }
    >
      {photos.map((photo, index) => (
        <Tile key={photo._id} photo={photo} index={index} uniform={uniform} onOpen={onPhotoClick} />
      ))}
    </div>
  );
};

export { SkeletonCard };
export default GalleryGrid;
