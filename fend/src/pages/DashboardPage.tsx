import { Link, useNavigate } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { useEvents } from "../hooks/useEvents";
import { eventsApi } from "../api/events";
import { EventStatusBadge } from "../components/events/EventStatusBadge";
import type { User } from "../types";
import type { Event } from "../types/event";

/* ─── helpers ────────────────────────────────────────────── */
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const relativeTime = (iso: string) => {
  const diff = new Date(iso).getTime() - Date.now();
  const minutes = Math.round(diff / 60000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return rtf.format(days, "day");
  return rtf.format(Math.round(days / 30), "month");
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const initialsOf = (name?: string) =>
  (name ?? "?").split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2);

const members = (e: Event): User[] =>
  (e.teamMembers ?? []).filter((m): m is User => typeof m === "object" && m !== null);

/* ─── pieces ─────────────────────────────────────────────── */
const Avatars = ({ users }: { users: User[] }) => (
  <div className="flex -space-x-1.5">
    {users.slice(0, 3).map((u) => (
      <span
        key={u._id}
        title={u.name}
        className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[10px] font-medium text-white ring-2 ring-white"
      >
        {initialsOf(u.name)}
      </span>
    ))}
    {users.length > 3 && (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EDEAE8] text-[10px] font-medium text-body ring-2 ring-white">
        +{users.length - 3}
      </span>
    )}
  </div>
);

const Metric = ({
  label,
  value,
  dot,
  loading,
}: {
  label: string;
  value: number;
  dot?: string;
  loading: boolean;
}) => (
  <div className="px-5 py-5 sm:px-6">
    <p className="font-display text-[44px] font-normal leading-none tnum">{loading ? "–" : value}</p>
    <p className="mt-2 flex items-center gap-2 text-[13px] text-body">
      {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
      {label}
    </p>
  </div>
);

/* ─── page ───────────────────────────────────────────────── */
const DashboardPage = () => {
  const { isAdmin } = useAuthStore();
  const navigate = useNavigate();

  const { data: events, isLoading, isError, refetch } = useEvents();
  const { data: team, isLoading: teamLoading } = useQuery<User[]>({
    queryKey: ["team-members"],
    queryFn: eventsApi.getTeamMembers,
    enabled: isAdmin,
  });

  const list: Event[] = events ?? [];
  const live = list.filter((e) => e.status === "published");
  const inProgress = list.filter((e) => e.status === "active");
  const drafts = list.filter((e) => !e.status || e.status === "draft");
  const byRecent = [...list].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  const recent = byRecent.slice(0, 6);
  const latest = byRecent[0];
  const total = list.length;

  const headline = (() => {
    if (isLoading) return null;
    if (total === 0) return "No events yet.";
    const parts: string[] = [];
    if (live.length) parts.push(`${plural(live.length, "gallery is", "galleries are")} live`);
    if (inProgress.length) parts.push(`${plural(inProgress.length, "event is", "events are")} in progress`);
    if (!parts.length) return `${plural(drafts.length, "draft is", "drafts are")} waiting to be finished.`;
    return parts.join(" and ") + ".";
  })();

  const subline = (() => {
    if (isLoading) return null;
    if (total === 0)
      return isAdmin
        ? "Create your first event to start collecting photos and publish a client gallery."
        : "Events appear here once an admin assigns you to one.";
    const bits: string[] = [];
    if (drafts.length && (live.length || inProgress.length))
      bits.push(`${plural(drafts.length, "draft is", "drafts are")} waiting to be finished.`);
    if (latest) bits.push(`Last change: ${latest.title}, ${relativeTime(latest.updatedAt)}.`);
    return bits.join(" ");
  })();

  const seg = (n: number) => (total ? `${(n / total) * 100}%` : "0%");

  return (
    <div className="mx-auto max-w-[1180px] px-6 py-10 xl:px-10 xl:py-12">
      {/* ── Headline ── */}
      <section className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-h-[108px] max-w-[720px]">
          {isLoading ? (
            <div className="space-y-3 pt-1" aria-label="Loading">
              <div className="h-9 w-[420px] max-w-full animate-pulse rounded bg-[#E6E2E0]" />
              <div className="h-4 w-[300px] max-w-full animate-pulse rounded bg-[#E6E2E0]" />
            </div>
          ) : (
            <>
              <h1 className="font-display text-[36px] font-normal leading-[1.1] [text-wrap:balance] sm:text-[44px]">{headline}</h1>
              {subline && <p className="mt-3 text-[15px] leading-relaxed text-body">{subline}</p>}
            </>
          )}
        </div>
        {isAdmin && (
          <button
            onClick={() => navigate("/app/events")}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-ink px-5 text-[14px] font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            <Plus size={16} /> New event
          </button>
        )}
      </section>

      {/* ── Pipeline ── */}
      <section className="mt-10 overflow-hidden rounded-lg border border-line bg-white" aria-label="Events by status">
        <div className="grid grid-cols-2 divide-x divide-line sm:grid-cols-4 [&>*:nth-child(n+3)]:max-sm:border-t [&>*:nth-child(n+3)]:max-sm:border-line">
          <Metric label="Events" value={total} loading={isLoading} />
          <Metric label="Live galleries" value={live.length} dot="bg-ok" loading={isLoading} />
          <Metric label="In progress" value={inProgress.length} dot="bg-warn" loading={isLoading} />
          <Metric label="Drafts" value={drafts.length} dot="bg-[#A39BA0]" loading={isLoading} />
        </div>
        <div className="flex h-1.5 w-full bg-[#EDEAE8]" role="img" aria-label="Share of events by status">
          <span className="bg-ok" style={{ width: seg(live.length) }} />
          <span className="bg-warn" style={{ width: seg(inProgress.length) }} />
          <span className="bg-[#A39BA0]" style={{ width: seg(drafts.length) }} />
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ── Recent events ── */}
        <section aria-labelledby="recent-h" className="min-w-0">
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h2 id="recent-h" className="font-display text-[24px] font-medium">Recent events</h2>
            <Link to="/app/events" className="text-[13.5px] font-medium text-safelight underline-offset-4 hover:underline">
              All events
            </Link>
          </div>

          {isLoading && (
            <ul className="divide-y divide-line">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex animate-pulse items-center justify-between py-5">
                  <div className="space-y-2">
                    <div className="h-5 w-48 rounded bg-[#E6E2E0]" />
                    <div className="h-3.5 w-72 max-w-[60vw] rounded bg-[#EDEAE8]" />
                  </div>
                  <div className="h-4 w-16 rounded bg-[#EDEAE8]" />
                </li>
              ))}
            </ul>
          )}

          {isError && (
            <div className="py-12">
              <p className="text-[15px] font-medium">Events didn't load.</p>
              <p className="mt-1 text-[14px] text-body">Check your connection, then try again.</p>
              <button
                onClick={() => refetch()}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-md border border-line bg-white px-3.5 text-[13.5px] font-medium hover:bg-surface"
              >
                <RefreshCw size={14} /> Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && recent.length === 0 && (
            <div className="py-12">
              <p className="text-[15px] font-medium">Nothing here yet.</p>
              <p className="mt-1 max-w-[380px] text-[14px] leading-relaxed text-body">
                {isAdmin
                  ? "Events you create show up here with their status and team."
                  : "Assigned events show up here."}
              </p>
            </div>
          )}

          {!isLoading && !isError && recent.length > 0 && (
            <ul className="divide-y divide-line">
              {recent.map((ev) => (
                <li key={ev._id}>
                  <Link
                    to={`/app/events/${ev._id}`}
                    className="group -mx-3 flex items-center gap-5 rounded-md px-3 py-4 transition-colors hover:bg-white"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[20px] font-medium leading-snug group-hover:text-safelight">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 truncate text-[13.5px] text-muted">
                        {ev.description || "No description"}
                      </p>
                    </div>
                    <div className="hidden w-[104px] sm:block">
                      <EventStatusBadge status={ev.status ?? "draft"} />
                    </div>
                    <div className="hidden w-[84px] justify-end md:flex">
                      <Avatars users={members(ev)} />
                    </div>
                    <p className="w-[88px] shrink-0 text-right text-[13px] text-muted">{relativeTime(ev.updatedAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ── Side column ── */}
        <aside className="min-w-0 space-y-10">
          <section aria-labelledby="drafts-h">
            <h2 id="drafts-h" className="border-b border-ink pb-3 font-display text-[24px] font-medium">
              To finish
            </h2>
            {isLoading ? (
              <div className="mt-4 h-4 w-40 animate-pulse rounded bg-[#E6E2E0]" />
            ) : drafts.length === 0 ? (
              <p className="py-4 text-[14px] text-body">No drafts. Everything has moved forward.</p>
            ) : (
              <ul className="divide-y divide-line">
                {drafts.slice(0, 4).map((ev) => (
                  <li key={ev._id}>
                    <Link
                      to={`/app/events/${ev._id}`}
                      className="flex items-center justify-between gap-3 py-3 text-[14px] hover:text-safelight"
                    >
                      <span className="truncate font-medium">{ev.title}</span>
                      <span className="shrink-0 text-[13px] text-muted">Open</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {isAdmin && (
            <section aria-labelledby="team-h">
              <div className="flex items-baseline justify-between border-b border-ink pb-3">
                <h2 id="team-h" className="font-display text-[24px] font-medium">Team</h2>
                <Link to="/app/team" className="text-[13.5px] font-medium text-safelight underline-offset-4 hover:underline">
                  Manage
                </Link>
              </div>
              {teamLoading ? (
                <div className="mt-4 h-4 w-40 animate-pulse rounded bg-[#E6E2E0]" />
              ) : !team || team.length === 0 ? (
                <p className="py-4 text-[14px] text-body">No one else yet. Add photographers and editors from Team.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {team.slice(0, 5).map((m) => (
                    <li key={m._id} className="flex items-center gap-3 py-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-medium text-white">
                        {initialsOf(m.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium">{m.name}</span>
                        <span className="block truncate text-[12.5px] text-muted">{m.email}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};

export default DashboardPage;
