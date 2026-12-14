import React, { useEffect, useCallback, useRef } from "react";
import ReactDOM from "react-dom";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryPhoto } from "../../types/gallery";

interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelect?: (index: number) => void;
}

const THUMB_WINDOW = 7;

/**
 * Full-screen viewer. Keyboard: Esc closes, arrows move.
 * Swipe works on touch. Neighbouring photos are preloaded.
 */
const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  photos,
  currentIndex,
  onClose,
  onPrev,
  onNext,
  onSelect,
}) => {
  const photo = photos[currentIndex];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;
  const touchX = useRef<number | null>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && hasPrev) onPrev();
      else if (e.key === "ArrowRight" && hasNext) onNext();
    },
    [onClose, onPrev, onNext, hasPrev, hasNext]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  useEffect(() => {
    [photos[currentIndex + 1], photos[currentIndex - 1]].forEach((p) => {
      if (p) new Image().src = p.url;
    });
  }, [currentIndex, photos]);

  if (!photo) return null;

  const from = Math.max(0, Math.min(currentIndex - THUMB_WINDOW, photos.length - THUMB_WINDOW * 2 - 1));
  const thumbs = photos.slice(from, from + THUMB_WINDOW * 2 + 1);

  const navBtn =
    "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white md:flex";

  return ReactDOM.createPortal(
    <div
      className="on-ink animate-overlay fixed inset-0 z-[9000] flex flex-col bg-ink/[0.97] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer: ${photo.originalName}`}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (dx > 60 && hasPrev) onPrev();
        else if (dx < -60 && hasNext) onNext();
      }}
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
        <p className="font-mono text-[12px] text-white/60 tabular-nums">
          {String(currentIndex + 1).padStart(3, "0")} <span className="text-white/30">/</span> {String(photos.length).padStart(3, "0")}
          <span className="ml-4 hidden text-white/35 sm:inline">{photo.originalName}</span>
        </p>
        <button
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex h-10 w-10 items-center justify-center rounded-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={onClose}>
        {hasPrev && (
          <button onClick={(e) => { e.stopPropagation(); onPrev(); }} aria-label="Previous photo" className={`${navBtn} left-4`}>
            <ChevronLeft size={26} />
          </button>
        )}
        <img
          key={photo._id}
          src={photo.url}
          alt={photo.originalName}
          onClick={(e) => e.stopPropagation()}
          className="photo-in max-h-full max-w-full select-none object-contain"
          draggable={false}
        />
        {hasNext && (
          <button onClick={(e) => { e.stopPropagation(); onNext(); }} aria-label="Next photo" className={`${navBtn} right-4`}>
            <ChevronRight size={26} />
          </button>
        )}
      </div>

      <div className="flex h-24 shrink-0 items-center justify-center gap-1.5 px-4">
        {onSelect &&
          thumbs.map((t, i) => {
            const idx = from + i;
            const active = idx === currentIndex;
            return (
              <button
                key={t._id}
                onClick={() => onSelect(idx)}
                aria-label={`Go to photo ${idx + 1}`}
                aria-current={active}
                className={`hidden h-14 w-14 shrink-0 overflow-hidden rounded-sm transition-opacity sm:block ${
                  active ? "opacity-100 outline outline-2 outline-offset-2 outline-primary-glow" : "opacity-40 hover:opacity-80"
                }`}
              >
                <img src={t.url} alt="" className="h-full w-full object-cover" loading="lazy" draggable={false} />
              </button>
            );
          })}
      </div>
    </div>,
    document.body
  );
};

export default GalleryLightbox;
