import React, { useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { RefreshCw, Rows3, LayoutGrid, LockKeyhole } from "lucide-react";
import { Logo } from "../../components/brand/Logo";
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
  <div className="flex min-h-screen flex-col bg-surface">
    <header className="flex h-14 items-center border-b border-line bg-canvas px-4 sm:px-8">
      <Logo />
    </header>
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-[420px] border border-line bg-canvas p-6">
        <h1 className="font-display text-[24px] font-bold leading-tight tracking-tight">{title}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">{message}</p>
        {showRetry && onRetry && (
          <button
            onClick={onRetry}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-sm border border-line bg-canvas px-4 text-[13px] font-semibold hover:bg-gridcell"
          >
            <RefreshCw size={14} /> Try again
          </button>
        )}
      </div>
    </main>
  </div>
);

// ─── Loading page ─────────────────────────────────────────────────────────────

const GalleryLoadingPage: React.FC = () => (
  <div className="min-h-screen bg-canvas" aria-busy="true" aria-label="Loading gallery">
    <div className="h-14 border-b border-line" />
    <div className="mx-auto max-w-[1800px] px-4 sm:px-8">
      <div className="space-y-3 border-b border-ink pb-5 pt-8">
        <div className="h-8 w-72 animate-pulse bg-gridcell" />
        <div className="h-4 w-96 max-w-full animate-pulse bg-gridcell" />
      </div>
      <div className="grid grid-cols-2 gap-3 py-6 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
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
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-canvas px-4 sm:px-8">
        <Logo />
        <div className="flex items-center gap-4">
          <p className="hidden items-center gap-1.5 font-mono text-[11px] font-medium uppercase text-ink-muted sm:flex">
            <LockKeyhole size={12} /> Private gallery
          </p>
          <div className="flex items-center border border-line" role="group" aria-label="Gallery layout">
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
                className={`flex h-8 w-8 items-center justify-center transition-colors ${
                  layout === key ? "bg-ink text-white" : "text-ink-secondary hover:bg-gridcell"
                }`}
              >
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1800px] flex-1 px-4 pb-12 sm:px-8">
        <GalleryHeader
          title={data.event.title}
          description={data.event.description}
          photoCount={data.totalPhotos}
        />
        <div className="pt-6">
          <GalleryGrid photos={data.photos} onPhotoClick={openLightbox} layout={layout} />
        </div>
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

      <footer className="border-t border-line px-4 py-4 font-mono text-[11px] text-ink-muted sm:px-8">
        PRIVATE GALLERY · PLEASE DON'T SHARE THE LINK OR PIN
      </footer>
    </div>
  );
};

export default PublicGalleryPage;
