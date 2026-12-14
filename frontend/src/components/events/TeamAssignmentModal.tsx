import React, { useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import type { Event } from "../../types/event";
import type { User } from "../../types";
import { useTeamMembers, useUpdateEventTeam } from "../../hooks/useEvents";
import { Button } from "../ui/Button";

interface TeamAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

export const TeamAssignmentModal: React.FC<TeamAssignmentModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  const { data: availableTeam = [], isLoading: isLoadingTeam } = useTeamMembers();
  const updateTeamMutation = useUpdateEventTeam();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen && event) {
      const currentIds = event.teamMembers
        ? event.teamMembers.map((m) => (typeof m === "string" ? m : m._id))
        : [];
      setSelectedIds(currentIds);
    }
  }, [isOpen, event]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleUser = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSave = async () => {
    try {
      await updateTeamMutation.mutateAsync({
        id: event._id,
        teamMembers: selectedIds,
      });
      onClose();
    } catch {
      // Handled in mutation state
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 animate-overlay"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-[520px] rounded-lg animate-modal shadow-[0_8px_32px_rgba(9,9,11,0.16)] bg-canvas p-6 sm:p-8  transition-all animate-fade-up max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between pb-4 border-b border-line">
          <div>
            <h2 className="text-[20px] font-semibold text-ink">Manage Team</h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Select the team members assigned to this event.
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted hover:bg-gridcell hover:text-ink transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-ink">Team Members</span>
          <span className="text-[12.5px] font-semibold text-primary">
            Selected: {selectedIds.length} members
          </span>
        </div>

        <div className="my-4 flex-1 overflow-y-auto pr-1">
          {updateTeamMutation.isError && (
            <div className="mb-3 rounded-sm border border-danger/30 bg-danger-soft p-3 text-[13px] text-danger">
              {(updateTeamMutation.error as Error)?.message || "Unable to update team assignment."}
            </div>
          )}

          {isLoadingTeam ? (
            <div className="p-8 text-center text-[13px] text-ink-muted">Loading team members...</div>
          ) : (availableTeam as User[]).length === 0 ? (
            <div className="rounded-sm border border-dashed border-line p-6 text-center text-[13px] text-ink-muted">
              No team members available.
            </div>
          ) : (
            <div className="space-y-2">
              {(availableTeam as User[]).map((member: User) => {
                const isSelected = selectedIds.includes(member._id);
                return (
                  <div
                    key={member._id}
                    onClick={() => toggleUser(member._id)}
                    className={`flex items-center justify-between p-3 rounded-sm border transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary/40 bg-primary-soft"
                        : "border-line bg-canvas hover:bg-surface"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary-soft text-[13px] font-semibold text-primary">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[13.5px] font-semibold text-ink leading-tight">
                          {member.name}
                        </p>
                        <p className="text-[11.5px] text-ink-muted">{member.email}</p>
                      </div>
                    </div>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-sm border transition-all ${
                        isSelected
                          ? "bg-primary border-primary text-white"
                          : "border-line bg-canvas"
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-line flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-sm text-[14px] font-semibold text-ink-secondary hover:bg-gridcell transition-colors"
          >
            Cancel
          </button>
          <div className="w-36">
            <Button
              type="button"
              onClick={handleSave}
              isLoading={updateTeamMutation.isPending}
              loadingText="Saving..."
            >
              Save Team
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
