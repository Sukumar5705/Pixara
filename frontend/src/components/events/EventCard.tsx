import React from "react";
import { Link } from "react-router-dom";
import type { Event } from "../../types/event";
import { EventStatusBadge } from "./EventStatusBadge";
import { useEventPhotos } from "../../hooks/photos/useEventPhotos";

interface EventCardProps {
  event: Event;
}

/** One contact-sheet frame: cover photo first, then structured metadata. */
export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const { data: photos } = useEventPhotos(event._id);
  const cover = photos?.find((p) => p.isSelected) ?? photos?.[0];
  const selected = photos?.filter((p) => p.isSelected).length ?? 0;
  const teamCount = event.teamMembers?.length ?? 0;
  const date = new Date(event.createdAt)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase();

  return (
    <Link
      to={`/app/events/${event._id}`}
      className="group flex flex-col rounded-sm border border-line bg-canvas transition-colors hover:border-ink"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-gridcell">
        {cover ? (
          <img src={cover.url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="label">{photos ? "No photos yet" : "Loading…"}</span>
          </div>
        )}
        <span className="absolute left-2 top-2 bg-ink px-1.5 py-0.5 font-mono text-[10px] text-white">
          EVT_{event._id.slice(-4).toUpperCase()}
        </span>
        <span className="absolute right-2 top-2">
          <EventStatusBadge status={event.status} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="truncate font-display text-[14px] font-semibold group-hover:text-primary">{event.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.4em] text-[12px] leading-snug text-ink-secondary">
          {event.description || "No description"}
        </p>
        <dl className="mt-3 flex items-center justify-between border-t border-line pt-2.5 font-mono text-[11px] text-ink-muted">
          <dt className="sr-only">Selected photos</dt>
          <dd>{photos ? `${selected} / ${photos.length} SELECTED` : "– / – SELECTED"}</dd>
          <dt className="sr-only">Team members</dt>
          <dd>{teamCount} {teamCount === 1 ? "MEMBER" : "MEMBERS"}</dd>
        </dl>
        <p className="meta mt-1 font-normal">{date}</p>
      </div>
    </Link>
  );
};
