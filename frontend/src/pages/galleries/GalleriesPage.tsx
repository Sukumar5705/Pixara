import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Copy, Check, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { eventsApi } from "../../api/events";
import { galleriesApi } from "../../api/galleries";
import { useEventPhotos } from "../../hooks/photos/useEventPhotos";
import { SectionHeader } from "../../components/ui/SectionHeader";
import { Button } from "../../components/ui/Button";
import type { Event } from "../../types/event";
import type { GalleryCredentials } from "../../api/galleries";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

/** One row of the gallery index. Each row loads its own gallery status. */
const GalleryRow: React.FC<{ event: Event }> = ({ event }) => {
  const [copied, setCopied] = useState(false);
  const { data: photos } = useEventPhotos(event._id);
  const { data: gallery, isLoading, isError, error } = useQuery<GalleryCredentials>({
    queryKey: ["gallery-credentials", event._id],
    queryFn: () => galleriesApi.getGalleryCredentials(event._id),
    retry: false, // 404 = not published
  });

  const httpStatus = (error as { response?: { status?: number } })?.response?.status;
  const notPublished = isError && httpStatus === 404;
  const failed = isError && !notPublished;
  const cover = photos?.find((p) => p.isSelected) ?? photos?.[0];

  const handleCopy = () => {
    if (!gallery?.url) return;
    navigator.clipboard.writeText(gallery.url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  let state: { label: string; cls: string };
  if (isLoading) state = { label: "…", cls: "text-ink-muted" };
  else if (gallery) state = gallery.isActive ? { label: "ACTIVE", cls: "text-success" } : { label: "INACTIVE", cls: "text-warning" };
  else if (notPublished) state = { label: "NOT PUBLISHED", cls: "text-ink-muted" };
  else state = { label: "UNAVAILABLE", cls: "text-danger" };

  return (
    <tr className="hover:bg-surface">
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-12 shrink-0 overflow-hidden border border-line bg-gridcell">
            {cover && <img src={cover.url} alt="" loading="lazy" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0">
            <Link to={`/app/events/${event._id}`} className="block truncate text-[13px] font-medium hover:text-primary">
              {event.title}
            </Link>
            <span className="meta">EVT_{event._id.slice(-4).toUpperCase()}</span>
          </div>
        </div>
      </td>
      <td className="px-4 py-2.5 font-mono text-[12px] text-primary">
        {gallery ? `/gallery/${gallery.slug}` : <span className="text-ink-muted">–</span>}
      </td>
      <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-ink-secondary">
        {gallery ? fmtDate(gallery.publishedAt) : "–"}
      </td>
      <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums">{photos ? photos.length : "–"}</td>
      <td className={`px-4 py-2.5 font-mono text-[11px] ${state.cls}`}>{state.label}</td>
      <td className="px-4 py-2.5">
        <div className="flex items-center justify-end gap-1">
          {gallery && (
            <>
              <a
                href={gallery.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${event.title} gallery`}
                className="flex h-7 w-7 items-center justify-center rounded-sm text-ink-secondary hover:bg-gridcell hover:text-primary"
              >
                <ExternalLink size={14} />
              </a>
              <button
                onClick={handleCopy}
                aria-label="Copy gallery link"
                className={`flex h-7 w-7 items-center justify-center rounded-sm hover:bg-gridcell ${copied ? "text-success" : "text-ink-secondary hover:text-primary"}`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </>
          )}
          <Link
            to={`/app/events/${event._id}`}
            className="ml-1 font-mono text-[11px] font-medium uppercase text-primary hover:underline"
          >
            {gallery ? "Manage" : failed ? "Open" : "Publish"}
          </Link>
        </div>
      </td>
    </tr>
  );
};

const GalleriesPage: React.FC = () => {
  const { data: events, isLoading, isError, refetch } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: eventsApi.getEvents,
  });
  const allEvents = events ?? [];

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      <SectionHeader title="Gallery index" meta={isLoading ? "–" : `${allEvents.length} EVENTS · PIN-PROTECTED`} />

      {isError && (
        <div className="border border-line p-8">
          <p className="text-[14px] font-semibold">Events didn't load.</p>
          <p className="mt-1 text-[13px] text-ink-secondary">Gallery status comes from your events. Try again.</p>
          <Button variant="quiet" size="sm" fullWidth={false} className="mt-4" onClick={() => refetch()}>
            <RefreshCw size={13} /> Try again
          </Button>
        </div>
      )}

      {!isError && (
        <div className="overflow-x-auto rounded-sm border border-line">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-line bg-gridcell font-mono text-[10px] uppercase text-ink-secondary">
              <tr>
                <th className="px-4 py-2 font-medium">Event</th>
                <th className="px-4 py-2 font-medium">Slug</th>
                <th className="px-4 py-2 font-medium">Published</th>
                <th className="px-4 py-2 text-right font-medium">Photos</th>
                <th className="px-4 py-2 font-medium">State</th>
                <th className="px-4 py-2" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {isLoading &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-3"><div className="h-9 animate-pulse bg-gridcell" /></td>
                  </tr>
                ))}
              {!isLoading && allEvents.map((event) => <GalleryRow key={event._id} event={event} />)}
            </tbody>
          </table>
          {!isLoading && allEvents.length === 0 && (
            <div className="px-4 py-12 text-center">
              <p className="text-[14px] font-semibold">No events to publish yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] text-ink-secondary">
                Select photos in an event, then publish it as a gallery for your client.
              </p>
              <Link to="/app/events" className="mt-4 inline-block font-mono text-[11px] font-medium uppercase text-primary hover:underline">
                Go to events →
              </Link>
            </div>
          )}
        </div>
      )}
      <p className="text-[12px] text-ink-muted">
        PINs are shown once, when a gallery is published. Open an event to publish, republish or deactivate its gallery.
      </p>
    </div>
  );
};

export default GalleriesPage;
