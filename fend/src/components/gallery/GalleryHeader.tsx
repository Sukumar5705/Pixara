import React from "react";
import { ArrowDown } from "lucide-react";
import { Logo } from "../brand/Logo";

interface GalleryHeaderProps {
  title: string;
  description?: string;
  photoCount: number;
  coverUrl?: string;
  onScrollToPhotos: () => void;
}

/**
 * Cover of the delivered gallery. The first photograph is the cover,
 * the title sits on it, and nothing else competes.
 */
const GalleryHeader: React.FC<GalleryHeaderProps> = ({
  title,
  description,
  photoCount,
  coverUrl,
  onScrollToPhotos,
}) => (
  <header className="relative isolate flex min-h-[560px] h-[92vh] flex-col justify-between overflow-hidden bg-ink text-white">
    {coverUrl && (
      <img
        src={coverUrl}
        alt=""
        className="photo-in absolute inset-0 -z-20 h-full w-full object-cover"
        fetchPriority="high"
      />
    )}
    {/* legibility scrims */}
    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#19141A] via-[#19141A]/40 to-transparent" />
    <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#19141A]/60 to-transparent" />

    <div className="flex items-center px-6 py-6 sm:px-10">
      <Logo tone="light" size={26} />
    </div>

    <div className="px-6 pb-10 sm:px-10 sm:pb-14">
      <h1 className="font-display max-w-[16ch] text-[48px] font-normal leading-[1.02] sm:text-[72px] lg:text-[96px]">
        {title}
      </h1>
      {description && (
        <p className="mt-5 max-w-[560px] text-[16px] leading-relaxed text-white/75 sm:text-[17px]">
          {description}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="text-[14px] text-white/80 tnum">
          {photoCount.toLocaleString()} {photoCount === 1 ? "photograph" : "photographs"}
        </p>
        <button
          onClick={onScrollToPhotos}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-[#F4F2F0] px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-white"
        >
          View gallery <ArrowDown size={16} />
        </button>
      </div>
    </div>
  </header>
);

export default GalleryHeader;
