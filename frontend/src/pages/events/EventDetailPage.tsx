import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Edit3,
  UserPlus,
  Trash2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useEvent, useDeleteEvent } from "../../hooks/useEvents";
import { useAuthStore } from "../../store/authStore";
import { EditEventModal } from "../../components/events/EditEventModal";
import { TeamAssignmentModal } from "../../components/events/TeamAssignmentModal";
import { DeleteEventDialog } from "../../components/events/DeleteEventDialog";
import { EventStatusBadge } from "../../components/events/EventStatusBadge";
import { Button } from "../../components/ui/Button";
import { PhotoWorkspace } from "../../components/photos/PhotoWorkspace";
import GalleryWorkspace from "../../components/gallery/GalleryWorkspace";
import type { User } from "../../types";

export const EventDetailPage: React.FC = () => {
  const { id: eventId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();

  const { data: event, isLoading, isError, refetch } = useEvent(eventId);
  const deleteEventMutation = useDeleteEvent();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 sm:p-6 lg:p-8 animate-pulse">
        <div className="h-6 w-32 rounded bg-line" />
        <div className="h-10 w-2/3 rounded bg-line" />
        <div className="h-32 w-full rounded-sm bg-line" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 rounded-sm bg-line" />
          <div className="h-48 rounded-sm bg-line" />
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col items-center justify-center rounded-sm border border-line bg-canvas p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-danger-soft text-danger mb-4">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-[18px] font-semibold text-ink">Event not found</h2>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Unable to load this event. It may have been deleted or you may not have access.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 rounded-sm border border-line bg-canvas px-4 py-2 text-[13.5px] font-semibold text-ink hover:bg-surface"
            >
              <RefreshCw size={15} />
              <span>Try Again</span>
            </button>
            <Link
              to="/app/events"
              className="flex items-center gap-2 rounded-sm bg-primary px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-primary-hover"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const creatorName =
    typeof event.createdBy === "object" && event.createdBy !== null
      ? (event.createdBy as User).name
      : "Admin";

  const handleDelete = async () => {
    try {
      await deleteEventMutation.mutateAsync(event._id);
      setIsDeleteDialogOpen(false);
      navigate("/app/events");
    } catch {
      // Error handled in mutation hook
    }
  };

  const code = `EVT_${event._id.slice(-4).toUpperCase()}`;
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  const teamCount = event.teamMembers?.length ?? 0;

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* ── Header ── */}
      <header className="flex flex-col gap-4 border-b border-ink pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-3">
            <span className="bg-ink px-1.5 py-0.5 font-mono text-[10px] text-white">{code}</span>
            <EventStatusBadge status={event.status} variant="page" />
          </div>
          <h2 className="font-display text-[24px] font-bold leading-tight sm:text-[28px]">{event.title}</h2>
          <p className="mt-1 max-w-2xl text-[13px] text-ink-secondary">{event.description || "No description provided."}</p>
        </div>

        {isAdmin && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="quiet" size="sm" fullWidth={false} onClick={() => setIsEditModalOpen(true)}>
              <Edit3 size={13} /> Edit
            </Button>
            <Button variant="quiet" size="sm" fullWidth={false} onClick={() => setIsTeamModalOpen(true)}>
              <UserPlus size={13} /> Team
            </Button>
            <Button
              variant="quiet"
              size="sm"
              fullWidth={false}
              className="border-danger/30 text-danger hover:bg-danger-soft"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 size={13} /> Delete
            </Button>
          </div>
        )}
      </header>

      {/* ── Information and team ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-sm border border-line" aria-labelledby="info-h">
          <div className="border-b border-line bg-surface px-4 py-2.5">
            <h3 id="info-h" className="font-display text-[12px] font-bold uppercase tracking-wider">Event information</h3>
          </div>
          <dl className="divide-y divide-line">
            {[
              ["Created by", creatorName, false],
              ["Created", fmt(event.createdAt), true],
              ["Last updated", fmt(event.updatedAt), true],
            ].map(([label, value, mono]) => (
              <div key={label as string} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="label">{label as string}</dt>
                <dd className={`truncate text-[13px] font-medium ${mono ? "font-mono text-[12px]" : ""}`}>{value as string}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="overflow-hidden rounded-sm border border-line lg:col-span-2" aria-labelledby="team-h">
          <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5">
            <h3 id="team-h" className="font-display text-[12px] font-bold uppercase tracking-wider">Assigned team</h3>
            <span className="meta">{teamCount} {teamCount === 1 ? "MEMBER" : "MEMBERS"}</span>
          </div>

          {teamCount === 0 ? (
            <div className="px-4 py-8">
              <p className="text-[13px] font-semibold">No one assigned yet</p>
              <p className="mt-1 text-[12px] text-ink-secondary">Assign photographers or editors to let them upload to this event.</p>
              {isAdmin && (
                <button onClick={() => setIsTeamModalOpen(true)} className="mt-3 font-mono text-[11px] font-medium uppercase text-primary hover:underline">
                  Manage team →
                </button>
              )}
            </div>
          ) : (
            <ul className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-y-0">
              {event.teamMembers.map((member: User | string, i: number) => {
                const userObj = typeof member === "object" ? (member as User) : null;
                const name = userObj ? userObj.name : "Team member";
                return (
                  <li
                    key={userObj?._id || String(member)}
                    className={`flex items-center gap-3 px-4 py-2.5 ${i >= 2 ? "sm:border-t sm:border-line" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-line" : ""}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-line bg-gridcell font-mono text-[10px] font-medium">
                      {name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium">{name}</span>
                      {userObj?.email && <span className="block truncate font-mono text-[11px] text-ink-muted">{userObj.email}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* ── Photo Workspace + Gallery Workspace ── */}
      <div className="space-y-6">
        <PhotoWorkspace eventId={eventId!} />
        {isAdmin && <GalleryWorkspace eventId={eventId!} />}
      </div>

      {/* ── Modals / Dialogs ── */}
      {isAdmin && (
        <>
          <EditEventModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            event={event}
          />
          <TeamAssignmentModal
            isOpen={isTeamModalOpen}
            onClose={() => setIsTeamModalOpen(false)}
            event={event}
          />
          <DeleteEventDialog
            isOpen={isDeleteDialogOpen}
            onClose={() => setIsDeleteDialogOpen(false)}
            onConfirm={handleDelete}
            event={event}
            isDeleting={deleteEventMutation.isPending}
          />
        </>
      )}
    </div>
  );
};

export default EventDetailPage;
