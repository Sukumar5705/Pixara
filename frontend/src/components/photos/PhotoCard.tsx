import React, { useState } from "react";
import { Trash2, Check } from "lucide-react";
import type { Photo } from "../../types/photo";

interface PhotoCardProps {
  photo: Photo;
  index: number;
  isAdmin: boolean;
  currentUserId?: string;
  onDelete: (photo: Photo) => void;
  onToggleSelect: (photo: Photo) => void;
  onClick: (index: number) => void;
}

/**
 * Individual photo card in the event workspace grid.
 *
 * Visual priority:
 *  1. Photograph (full card, object-cover)
 *  2. Selection state — blue ring (admin only)
 *  3. Actions — appear on hover
 *  4. Filename — subtle bottom overlay
 *
 * Admin:   can select/deselect, can delete any photo
 * Team:    can only delete their own photos, no selection
 */
export const PhotoCard: React.FC<PhotoCardProps> = ({
  photo,
  index,
  isAdmin,
  currentUserId,
  onDelete,
  onToggleSelect,
  onClick,
}) => {
  const [imgError, setImgError] = useState(false);

  const uploaderObj =
    typeof photo.uploadedBy === "object" ? photo.uploadedBy : null;
  const uploaderName = uploaderObj?.name ?? null;
  const isOwner = uploaderObj?._id === currentUserId;
  const canDelete = isAdmin || isOwner;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open lightbox if clicking a control
    const target = e.target as HTMLElement;
    if (
      target.closest("[data-action]")
    ) {
      return;
    }
    onClick(index);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Photo: ${photo.originalName}`}
      onClick={handleCardClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(index); }}
      className={`group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-sm border bg-gridcell transition-colors duration-100 ${
        photo.isSelected ? "border-primary outline outline-2 -outline-offset-2 outline-primary" : "border-line hover:border-ink"
      }`}
    >
      {/* ── Image ─────────────────────────────────────────── */}
      {imgError ? (
        <div className="flex h-full w-full items-center justify-center bg-gridcell">
          <span className="text-[11px] text-ink-muted font-medium text-center px-2">
            {photo.originalName}
          </span>
        </div>
      ) : (
        <img
          src={photo.url}
          alt={photo.originalName}
          loading={index < 8 ? "eager" : "lazy"}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          draggable={false}
        />
      )}

      {/* ── Admin: Selection checkbox (top-left) ────────── */}
      {isAdmin && (
        <button
          data-action="select"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(photo);
          }}
          aria-label={photo.isSelected ? "Deselect photo" : "Select photo"}
          className={`absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-sm border transition-colors duration-100 ${
            photo.isSelected
              ? "border-primary bg-primary opacity-100"
              : "border-ink bg-canvas opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          }`}
        >
          {photo.isSelected && <Check size={13} strokeWidth={3} className="text-white" />}
        </button>
      )}

      {/* ── Selected badge (always visible when selected) ── */}
      {photo.isSelected && (
        <div className="absolute right-2 top-2 z-10 border border-primary/30 bg-primary-soft px-1.5 py-0.5 font-mono text-[10px] text-primary">
          SELECTED
        </div>
      )}

      {/* ── Hover overlay with filename + delete ─────────── */}
      <div className="absolute inset-0 z-[5] flex flex-col justify-end opacity-0 transition-opacity duration-150 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto">
        <div className="flex items-end justify-between gap-2 bg-ink/75 p-2">
          {/* Filename + uploader */}
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[11px] text-white leading-tight">
              {photo.originalName}
            </p>
            {uploaderName && isAdmin && (
              <p className="text-[10px] text-white/60 truncate mt-0.5">
                {uploaderName}
              </p>
            )}
          </div>

          {/* Delete button */}
          {canDelete && (
            <button
              data-action="delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(photo);
              }}
              aria-label={`Delete ${photo.originalName}`}
              className="shrink-0 flex h-7 w-7 items-center justify-center rounded-sm bg-danger text-white hover:bg-danger/90 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
