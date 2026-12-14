import { CountUp } from "../components/ui/CountUp";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, RefreshCw, ExternalLink, Search } from "lucide-react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { useEvents } from "../hooks/useEvents";
import { eventsApi } from "../api/events";
import { photosApi } from "../api/photos";
import { galleriesApi } from "../api/galleries";
import type { GalleryCredentials } from "../api/galleries";
import { TopbarActions } from "../components/ui/TopbarActions";
import { SectionHeader } from "../components/ui/SectionHeader";
import { Button } from "../components/ui/Button";
import type { User } from "../types";
import type { Event } from "../types/event";
import { STATUS_TAG } from "../components/events/statusTag";
import type { Photo } from "../types/photo";

/* ─── helpers ───────────────────────────────────────────── */
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (n: number) => n.toLocaleString("en-US");
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

/* ─── pieces ────────────────────────────────────────────── */
const Metric = ({
  index,
  label,
  value,
  note,
  accent,
  loading,
}: {
  index: number;
  label: string;
  value: number;
  note: string;
  accent?: boolean;
  loading?: boolean;
}) => (
  <div className="reveal group p-5 transition-colors duration-300 hover:bg-canvas" style={{ "--i": index } as React.CSSProperties}>
    <p className="label">{pad(index)} / {label}</p>
    <p className="mt-1 font-display text-[28px] font-bold tabular-nums leading-tight">
      {loading ? <span className="skeleton inline-block h-7 w-14 align-middle" /> : <CountUp value={value} />}
    </p>
    <p className={`mt-1 text-[12px] ${accent ? "font-medium text-primary" : "text-ink-secondary"}`}>{loading ? " " : note}</p>
  </div>
);

const Tag = ({ cls, children }: { cls: string; children: React.ReactNode }) => (
  <span className={`border px-1.5 py-0.5 font-mono text-[10px] font-medium ${cls}`}>{children}</span>
);

const EmptyRow = ({ title, body }: { title: string; body: string }) => (
  <div className="px-4 py-8">
    <p className="text-[13px] font-semibold">{title}</p>
    <p className="mt-1 max-w-[420px] text-[12px] leading-relaxed text-ink-secondary">{body}</p>
  </div>
);

/* ─── page ──────────────────────────────────────────────── */
const DashboardPage = () => {
  const { isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("");

  const { data: events, isLoading, isError, refetch } = useEvents();
  const list: Event[] = useMemo(() => events ?? [], [events]);

  const { data: team, isLoading: teamLoading } = useQuery<User[]>({
    queryKey: ["team-members"],
    queryFn: eventsApi.getTeamMembers,
    enabled: isAdmin,
  });

  /* Photos per event: same query key as the event page, so the cache is shared. */
  const photoQueries = useQueries({
    queries: list.map((e) => ({
      queryKey: ["photos", e._id],
      queryFn: () => photosApi.getPhotosByEvent(e._id),
      staleTime: 45 * 60 * 1000,
    })),
  });
  const photosById = useMemo(() => {
    const m = new Map<string, Photo[] | undefined>();
    list.forEach((e, i) => m.set(e._id, photoQueries[i]?.data));
    return m;
  }, [list, photoQueries]);
  const photosLoading = isLoading || photoQueries.some((q) => q.isLoading);

  const published = useMemo(() => list.filter((e) => e.status === "published"), [list]);
  const galleryQueries = useQueries({
    queries: published.map((e) => ({
      queryKey: ["gallery-credentials", e._id],
      queryFn: () => galleriesApi.getGalleryCredentials(e._id),
      retry: false,
      enabled: isAdmin,
    })),
  });

  const active = list.filter((e) => e.status === "active");
  const drafts = list.filter((e) => !e.status || e.status === "draft");
  const totalPhotos = photoQueries.reduce((n, q) => n + (q.data?.length ?? 0), 0);
  const totalSelected = photoQueries.reduce((n, q) => n + (q.data?.filter((p) => p.isSelected).length ?? 0), 0);

  const recent = useMemo(
    () =>
      [...list]
        .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
        .filter((e) => e.title.toLowerCase().includes(filter.trim().toLowerCase()))
        .slice(0, 4),
    [list, filter]
  );

  const galleryRows = published
    .map((e, i) => ({ event: e, gallery: galleryQueries[i]?.data as GalleryCredentials | undefined, loading: galleryQueries[i]?.isLoading }))
    .filter((r) => r.gallery || r.loading);

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <TopbarActions>
        <div className="relative hidden sm:block">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter events…"
            aria-label="Filter events"
            className="h-8 w-56 rounded-sm border border-line bg-surface pl-8 pr-3 text-[12px] placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        {isAdmin && (
          <Button size="sm" fullWidth={false} onClick={() => navigate("/app/events", { state: { openCreate: true } })}>
            <Plus size={14} /> New event
          </Button>
        )}
      </TopbarActions>

      {/* ── 01–04 Metric strip ── */}
      <section
        aria-label="Studio totals"
        className="grid grid-cols-2 border border-line bg-surface lg:grid-cols-4 lg:divide-x lg:divide-line max-lg:[&>*:nth-child(odd)]:border-r max-lg:[&>*:nth-child(odd)]:border-line max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(n+3)]:border-line"
      >
        <Metric index={1} label="Events" value={list.length} note={`${fmt(active.length)} awaiting curation`} accent={active.length > 0} loading={isLoading} />
        <Metric index={2} label="Assets" value={totalPhotos} note={`${fmt(totalSelected)} selected`} loading={photosLoading} />
        <Metric index={3} label="Client galleries" value={published.length} note="PIN-protected" loading={isLoading} />
        {isAdmin ? (
          <Metric index={4} label="Team" value={team?.length ?? 0} note="Members on the studio" loading={teamLoading} />
        ) : (
          <Metric index={4} label="Drafts" value={drafts.length} note="Waiting to be finished" loading={isLoading} />
        )}
      </section>

      {/* ── Contact sheet ── */}
      <section className="space-y-3" aria-labelledby="sheet-h">
        <SectionHeader id="sheet-h" title="Contact sheet — recent events" to="/app/events" linkLabel="All events" />

        {isError && (
          <div className="border border-line p-6">
            <p className="text-[13px] font-semibold">Events didn't load.</p>
            <p className="mt-1 text-[12px] text-ink-secondary">Check your connection, then try again.</p>
            <Button variant="quiet" size="sm" fullWidth={false} className="mt-3" onClick={() => refetch()}>
              <RefreshCw size={13} /> Try again
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="border border-line">
                <div className="aspect-[4/3] skeleton" />
                <div className="space-y-2 p-3.5">
                  <div className="h-3.5 w-3/4 skeleton" />
                  <div className="h-3 w-1/2 skeleton" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !isError && recent.length === 0 && (
          <div className="border border-line">
            <EmptyRow
              title={filter ? "No events match that filter." : "No events yet."}
              body={
                filter
                  ? "Clear the filter to see all events."
                  : isAdmin
                  ? "Create an event to start uploading photos and publish a client gallery."
                  : "Events appear here once an admin assigns you to one."
              }
            />
          </div>
        )}

        {!isLoading && !isError && recent.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recent.map((ev, i) => {
              const photos = photosById.get(ev._id);
              const cover = photos?.find((p) => p.isSelected) ?? photos?.[0];
              const selected = photos?.filter((p) => p.isSelected).length;
              const tag = STATUS_TAG[ev.status ?? "draft"];
              return (
                <Link
                  key={ev._id}
                  to={`/app/events/${ev._id}`}
                  className="group lift reveal block rounded-sm border border-line bg-canvas"
                  style={{ "--i": i + 4 } as React.CSSProperties}
                >
                  <div className="crop zoom relative aspect-[4/3] overflow-hidden border-b border-line bg-gridcell">
                    {cover ? (
                      <img src={cover.url} alt={ev.title} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="label">{photos ? "No photos yet" : "Loading…"}</span>
                      </div>
                    )}
                    <span className="absolute left-2 top-2 bg-ink px-1.5 py-0.5 font-mono text-[10px] text-white">FRM_{pad(i + 1)}</span>
                    <span className="absolute right-2 top-2"><Tag cls={tag.cls}>{tag.label}</Tag></span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="truncate font-display text-[13px] font-semibold group-hover:text-primary">{ev.title}</h3>
                    <p className="meta mt-1">
                      {photos ? `${fmt(selected ?? 0)} / ${fmt(photos.length)} SELECTED` : "– / – SELECTED"}
                    </p>
                    <p className="meta mt-0.5 font-normal">{formatDate(ev.updatedAt)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Published gallery index (admin) ── */}
      {isAdmin && (
        <section className="overflow-hidden rounded-sm border border-line" aria-labelledby="index-h">
          <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5">
            <h2 id="index-h" className="font-display text-[12px] font-bold uppercase tracking-wider">Published gallery index</h2>
            <Link to="/app/galleries" className="font-mono text-[11px] font-medium uppercase text-primary hover:underline">Manage →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead className="border-b border-line bg-gridcell font-mono text-[10px] uppercase text-ink-secondary">
                <tr>
                  <th className="px-4 py-2 font-medium">Event</th>
                  <th className="px-4 py-2 font-medium">Slug</th>
                  <th className="px-4 py-2 text-right font-medium">Count</th>
                  <th className="px-4 py-2 text-right font-medium">State</th>
                  <th className="w-12 px-4 py-2" aria-label="Open" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {galleryRows.map(({ event, gallery, loading }) => (
                  <tr key={event._id} className="hover:bg-surface">
                    <td className="px-4 py-2.5 font-medium">
                      <Link to={`/app/events/${event._id}`} className="hover:text-primary">{event.title}</Link>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] text-primary">{gallery ? `/gallery/${gallery.slug}` : loading ? "…" : "–"}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums">{photosById.get(event._id)?.length ?? "–"}</td>
                    <td className={`px-4 py-2.5 text-right font-mono text-[11px] ${gallery?.isActive ? "text-success" : "text-ink-muted"}`}>
                      {gallery ? (gallery.isActive ? "ACTIVE" : "INACTIVE") : "…"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {gallery && (
                        <a href={gallery.url} target="_blank" rel="noreferrer" aria-label={`Open ${event.title} gallery`} className="text-ink-muted hover:text-primary">
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!isLoading && galleryRows.length === 0 && (
              <EmptyRow title="No published galleries." body="Publish an event from its page to create a PIN-protected client gallery." />
            )}
          </div>
        </section>
      )}

      {/* ── Drafts and team ── */}
      <div className={`grid gap-6 ${isAdmin ? "lg:grid-cols-2" : ""}`}>
        <section className="overflow-hidden rounded-sm border border-line" aria-labelledby="drafts-h">
          <div className="border-b border-line bg-surface px-4 py-2.5">
            <h2 id="drafts-h" className="font-display text-[12px] font-bold uppercase tracking-wider">To finish</h2>
          </div>
          {drafts.length === 0 && !isLoading ? (
            <EmptyRow title="No drafts." body="Every event has moved past draft." />
          ) : (
            <ul className="divide-y divide-line">
              {drafts.slice(0, 5).map((ev) => (
                <li key={ev._id}>
                  <Link to={`/app/events/${ev._id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] hover:bg-surface">
                    <span className="truncate font-medium">{ev.title}</span>
                    <span className="meta shrink-0">{formatDate(ev.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {isAdmin && (
          <section className="overflow-hidden rounded-sm border border-line" aria-labelledby="team-h">
            <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5">
              <h2 id="team-h" className="font-display text-[12px] font-bold uppercase tracking-wider">Team</h2>
              <Link to="/app/team" className="font-mono text-[11px] font-medium uppercase text-primary hover:underline">Manage →</Link>
            </div>
            {!teamLoading && (!team || team.length === 0) ? (
              <EmptyRow title="No team members yet." body="Members who register appear here and can be assigned to events." />
            ) : (
              <ul className="divide-y divide-line">
                {(team ?? []).slice(0, 5).map((m) => (
                  <li key={m._id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-line bg-gridcell font-mono text-[10px] font-medium">
                      {m.name.split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{m.name}</span>
                      <span className="block truncate font-mono text-[11px] text-ink-muted">{m.email}</span>
                    </span>
                    <span className="font-mono text-[10px] uppercase text-ink-secondary">{m.role}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
