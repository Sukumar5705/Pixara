import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Search, RefreshCw } from "lucide-react";
import { useEvents } from "../../hooks/useEvents";
import { useAuthStore } from "../../store/authStore";
import { EventCard } from "../../components/events/EventCard";
import { CreateEventModal } from "../../components/events/CreateEventModal";
import { TopbarActions } from "../../components/ui/TopbarActions";
import { SectionHeader } from "../../components/ui/SectionHeader";
import { Button } from "../../components/ui/Button";
import type { Event } from "../../types/event";

export const EventsPage: React.FC = () => {
  const { isAdmin } = useAuthStore();
  const { data: events, isLoading, isError, refetch } = useEvents();
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(
    () => Boolean((location.state as { openCreate?: boolean } | null)?.openCreate) && isAdmin
  );

  // Clear the one-shot navigation flag so a refresh doesn't reopen the dialog.
  useEffect(() => {
    if ((location.state as { openCreate?: boolean } | null)?.openCreate) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const all = useMemo(() => (events as Event[] | undefined) ?? [], [events]);
  const filteredEvents = useMemo(
    () =>
      all.filter((ev) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch = ev.title.toLowerCase().includes(q) || (ev.description && ev.description.toLowerCase().includes(q));
        const matchesStatus = statusFilter === "all" || (ev.status && ev.status === statusFilter);
        return matchesSearch && matchesStatus;
      }),
    [all, searchQuery, statusFilter]
  );

  const filtersActive = searchQuery !== "" || statusFilter !== "all";

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      <TopbarActions>
        {isAdmin && (
          <Button size="sm" fullWidth={false} onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={14} /> Create event
          </Button>
        )}
      </TopbarActions>

      {/* Filter bar */}
      <div className="flex flex-col gap-2 border border-line bg-surface p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or description…"
            aria-label="Search events"
            className="h-9 w-full rounded-sm border border-line bg-canvas pl-9 pr-3 text-[13px] placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-9 rounded-sm border border-line bg-canvas px-3 text-[13px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="active">Curate</option>
          <option value="published">Live</option>
        </select>
        <p className="meta sm:ml-auto">{isLoading ? "–" : `${filteredEvents.length} / ${all.length} EVENTS`}</p>
      </div>

      <SectionHeader title="Contact sheet — all events" />

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="border border-line">
              <div className="aspect-[4/3] animate-pulse bg-gridcell" />
              <div className="space-y-2 p-3.5">
                <div className="h-3.5 w-3/4 animate-pulse bg-gridcell" />
                <div className="h-3 w-1/2 animate-pulse bg-gridcell" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <div className="border border-line p-8">
          <p className="text-[14px] font-semibold">Events didn't load.</p>
          <p className="mt-1 text-[13px] text-ink-secondary">Check your connection, then try again.</p>
          <Button variant="quiet" size="sm" fullWidth={false} className="mt-4" onClick={() => refetch()}>
            <RefreshCw size={13} /> Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && filteredEvents.length === 0 && (
        <div className="border border-dashed border-line px-6 py-14 text-center">
          {all.length === 0 ? (
            <>
              <p className="text-[14px] font-semibold">{isAdmin ? "No events yet" : "No events assigned"}</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] text-ink-secondary">
                {isAdmin
                  ? "Create your first event to start uploading and curating photos."
                  : "Events show up here once an admin assigns you to one."}
              </p>
              {isAdmin && (
                <Button size="sm" fullWidth={false} className="mt-5" onClick={() => setIsCreateModalOpen(true)}>
                  <Plus size={14} /> Create event
                </Button>
              )}
            </>
          ) : (
            <>
              <p className="text-[14px] font-semibold">No matching events</p>
              <p className="mt-1 text-[13px] text-ink-secondary">Nothing matches your search or status filter.</p>
              {filtersActive && (
                <button
                  onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                  className="mt-4 font-mono text-[11px] font-medium uppercase text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </>
          )}
        </div>
      )}

      {!isLoading && !isError && filteredEvents.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filteredEvents.map((ev) => (
            <EventCard key={ev._id} event={ev} />
          ))}
        </div>
      )}

      {isAdmin && <CreateEventModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />}
    </div>
  );
};

export default EventsPage;
