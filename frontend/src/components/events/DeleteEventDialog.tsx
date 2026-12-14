import React, { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import type { Event } from "../../types/event";

interface DeleteEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  event: Event;
  isDeleting: boolean;
}

export const DeleteEventDialog: React.FC<DeleteEventDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  event,
  isDeleting,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 animate-overlay"
        onClick={() => {
          if (!isDeleting) onClose();
        }}
      />

      {/* Dialog card */}
      <div className="relative w-full max-w-[440px] rounded-lg animate-modal shadow-[0_8px_32px_rgba(9,9,11,0.16)] bg-canvas p-6  transition-all animate-fade-up">
        <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-danger-soft text-danger mb-4">
          <AlertTriangle size={24} />
        </div>

        <h3 className="text-[20px] font-semibold text-ink">Delete Event?</h3>
        <p className="mt-2 text-[14px] text-ink-secondary leading-relaxed">
          Are you sure you want to delete <strong className="text-ink">"{event.title}"</strong>? This action cannot be undone and will permanently delete event details.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="h-10 px-5 rounded-sm text-[14px] font-semibold text-ink-secondary hover:bg-gridcell transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="flex h-10 items-center justify-center rounded-sm bg-danger px-5 text-[14px] font-semibold text-white transition-all hover:bg-danger disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete Event"}
          </button>
        </div>
      </div>
    </div>
  );
};
