import React, { useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { RefreshCw, Rows3, LayoutGrid } from "lucide-react";
import { Logo, LogoMark } from "../../components/brand/Logo";
import type { GalleryData } from "../../types/gallery";
import { useVerifyGallery } from "../../hooks/galleries/useVerifyGallery";
import PinGate from "../../components/gallery/PinGate";
import GalleryHeader from "../../components/gallery/GalleryHeader";
import GalleryGrid, { type GalleryLayout } from "../../components/gallery/GalleryGrid";
import GalleryLightbox from "../../components/gallery/GalleryLightbox";
import { SkeletonCard } from "../../components/gallery/GalleryGrid";

// ─── Error page ───────────────────────────────────────────────────────────────

interface GalleryErrorPageProps {
  title: string;
  message: string;
  showRetry?: boolean;
  onRetry?: () => void;
}

const GalleryErrorPage: React.FC<GalleryErrorPageProps> = ({ title, message, showRetry, onRetry }) => (
  <div className="flex min-h-screen flex-col bg-ink text-[#F4F2F0]">
    <header className="px-6 py-6 sm:px-10">
      <Logo tone="light" size={26} />
    </header>
    <main className="flex flex-1 items-center px-6 pb-24 sm:px-10">
      <div className="max-w-[460px]">
        <h1 className="font-display text-[40px] leading-[1.1]">{title}</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-white/60">{message}</p>
        {showRetry && onRetry && (
          <button
            onClick={onRetry}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-md bg-[#F4F2F0] px-5 text-[14px] font-semibold text-ink hover:bg-white"
          >
            <RefreshCw size={15} /> Try again
          </button>
        )}
      </div>
    </main>
  </div>
);

// ─── Loading page ─────────────────────────────────────────────────────────────

const GalleryLoadingPage: React.FC = () => (
  <div className="min-h-screen bg-ink" aria-busy="true" aria-label="Loading gallery">
    <div className="relative h-[60vh] min-h-[360px] animate-pulse bg-[#2A232C]" />
    <div className="mx-auto grid max-w-[1800px] grid-cols-2 gap-2 p-2 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  </div>
);

// ─── Main page ────────────────────────────────────────────────────────────────

type PageState =
  | { kind: "pin" }
  | { kind: "loading" }
  | { kind: "gallery"; data: GalleryData }
  | { kind: "not_found" }
  | { kind: "server_error" };

/**
 * Public gallery page at /gallery/:slug.
 *
 * Flow:
 *   PIN screen → verify POST → gallery view
 *
 * This page has NO dependency on auth state, ProtectedRoute, or the admin layout.
 * It must remain accessible to unauthenticated customers.
 */
const PublicGalleryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const [state, setState] = useState<PageState>({ kind: "pin" });
  const [pinError, setPinError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [layout, setLayout] = useState<GalleryLayout>("masonry");
  const photosRef = useRef<HTMLDivElement>(null);

  const { mutate: verifyPin, isPending } = useVerifyGallery({
    onSuccess: (data) => {
      setPinError(null);
      setState({ kind: "gallery", data });
    },
    onError: (error) => {
      const status = error.response?.status;
      const message = error.response?.data?.message ?? "";

      if (status === 404) {
        // Gallery doesn't exist or isActive = false
        setPinError(message || "Gallery not found or inactive");
        // Keep on pin state so the not-found message shows inside PinGate
        setState({ kind: "pin" });
      } else if (status === 401) {
        // Wrong PIN — stay on pin screen, show inline error
        setPinError(message || "Incorrect PIN");
        setState({ kind: "pin" });
      } else {
        // Network / server error
        setPinError(message || "server_error");
        setState({ kind: "pin" });
      }
    },
  });

  const handlePinSubmit = useCallback(
    (pin: string) => {
      if (!slug) return;
      setPinError(null);
      verifyPin({ slug, pin });
    },
    [slug, verifyPin]
  );

  const handleRetry = useCallback(() => {
    setState({ kind: "pin" });
    setPinError(null);
  }, []);

  // ── Lightbox helpers ────────────────────────────────────────────────────
  const openLightbox = useCallback((index: number) => setLightboxIndex(index), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const handlePrev = useCallback(() => {
    setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i));
  }, []);
  const handleNext = useCallback(
    (totalPhotos: number) => {
      setLightboxIndex((i) => (i !== null && i < totalPhotos - 1 ? i + 1 : i));
    },
    []
  );

  // ── Renders ─────────────────────────────────────────────────────────────

  if (state.kind === "loading") {
    return <GalleryLoadingPage />;
  }

  if (state.kind === "not_found") {
    return (
      <GalleryErrorPage
        title="Gallery not found"
        message="This gallery link is invalid or no longer available. Please check the link provided by your photographer."
      />
    );
  }

  if (state.kind === "server_error") {
    return (
      <GalleryErrorPage
        title="Something went wrong"
        message="We couldn't load this gallery right now. Please check your connection and try again."
        showRetry
        onRetry={handleRetry}
      />
    );
  }

  if (state.kind === "pin") {
    return (
      <PinGate
        apiError={pinError}
        isLoading={isPending}
        onSubmit={handlePinSubmit}
      />
    );
  }

  // ── Gallery view ──────────────────────────────────────────────────────────
  const { data } = state;

  return (
    <div className="min-h-screen bg-ink text-[#F4F2F0]">
      <GalleryHeader
        title={data.event.title}
        description={data.event.description}
        photoCount={data.totalPhotos}
        coverUrl={data.photos[0]?.url}
        onScrollToPhotos={() => photosRef.current?.scrollIntoView({ behavior: "smooth" })}
      />

      <div
        ref={photosRef}
        className="sticky top-0 z-30 flex h-14 scroll-mt-0 items-center justify-between border-b border-white/10 bg-ink/90 px-4 backdrop-blur sm:px-6"
      >
        <LogoMark size={24} tone="light" />
        <div className="flex items-center gap-1" role="group" aria-label="Gallery layout">
          {([
            ["masonry", Rows3, "Natural proportions"],
            ["uniform", LayoutGrid, "Even grid"],
          ] as const).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => setLayout(key)}
              aria-label={label}
              aria-pressed={layout === key}
              title={label}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                layout === key ? "bg-white/12 text-white" : "text-white/45 hover:text-white"
              }`}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-[1800px] p-2 pb-16">
        <GalleryGrid photos={data.photos} onPhotoClick={openLightbox} layout={layout} />
      </main>

      {lightboxIndex !== null && (
        <GalleryLightbox
          photos={data.photos}
          currentIndex={lightboxIndex}
          onClose={closeLightbox}
          onPrev={handlePrev}
          onNext={() => handleNext(data.photos.length)}
          onSelect={setLightboxIndex}
        />
      )}

      <footer className="border-t border-white/10 px-6 py-8 text-center text-[13px] text-white/40">
        This gallery is private. Please don't share the link or PIN.
      </footer>
    </div>
  );
};

export default PublicGalleryPage;
