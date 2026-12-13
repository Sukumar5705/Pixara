import React, { useState } from "react";
import { Images } from "lucide-react";
import type { GalleryPhoto } from "../../types/gallery";

export type GalleryLayout = "masonry" | "uniform";

interface GalleryGridProps {
  photos: GalleryPhoto[];
  onPhotoClick: (index: number) => void;
  layout?: GalleryLayout;
}

const SkeletonCard: React.FC = () => (
  <div className="relative aspect-[4/3] overflow-hidden bg-[#2A232C]">
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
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
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`Open photo: ${photo.originalName}`}
      className={[
        "group relative block w-full cursor-zoom-in overflow-hidden bg-[#2A232C] focus-visible:outline-offset-[-2px]",
        uniform ? "aspect-[4/5]" : "mb-2 break-inside-avoid min-h-[140px]",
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
          "w-full transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.025]",
          uniform ? "h-full object-cover" : "h-auto",
          loaded ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />
    </button>
  );
};

/** Photographs only. No cards, no captions, no chrome. */
const GalleryGrid: React.FC<GalleryGridProps> = ({ photos, onPhotoClick, layout = "masonry" }) => {
  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center py-28 text-center text-white">
        <Images size={26} className="mb-5 text-white/40" />
        <p className="font-display text-[28px]">No photographs yet</p>
        <p className="mt-2 max-w-[320px] text-[15px] leading-relaxed text-white/55">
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
          ? "grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4"
          : "columns-2 gap-2 md:columns-3 xl:columns-4"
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
