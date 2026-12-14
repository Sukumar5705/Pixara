import React, { useEffect } from "react";
import { X, Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useCreateEvent, useTeamMembers } from "../../hooks/useEvents";
import { Button } from "../ui/Button";
import type { User } from "../../types";

const createEventSchema = z.object({
  title: z.string().min(1, "Event title is required").trim(),
  description: z.string().optional(),
});

type CreateEventFormData = z.infer<typeof createEventSchema>;

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const createEventMutation = useCreateEvent();
  const { data: teamMembers = [], isLoading: isLoadingTeam } = useTeamMembers();
  const [selectedTeam, setSelectedTeam] = React.useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEventFormData>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      reset();
      setSelectedTeam([]);
    }
  }, [isOpen, reset]);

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

  const toggleMember = (memberId: string) => {
    setSelectedTeam((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const onSubmit = async (data: CreateEventFormData) => {
    try {
      const createdEvent = await createEventMutation.mutateAsync({
        title: data.title,
        description: data.description,
        teamMembers: selectedTeam,
      });
      onClose();
      if (createdEvent && createdEvent._id) {
        navigate(`/app/events/${createdEvent._id}`);
      }
    } catch {
      // Error handled by mutation error state or interceptors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 animate-overlay"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-[520px] rounded-lg animate-modal shadow-[0_8px_32px_rgba(9,9,11,0.16)] bg-canvas p-6 sm:p-8  transition-all animate-fade-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-line">
          <div>
            <h2 className="text-[20px] font-semibold text-ink">Create Event</h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Create a new photography event for your team.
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

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4 overflow-y-auto pr-1">
          {createEventMutation.isError && (
            <div className="rounded-sm border border-danger/30 bg-danger-soft p-3 text-[13px] text-danger">
              {(createEventMutation.error as Error)?.message || "Failed to create event. Please try again."}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">
              Event Title <span className="text-danger">*</span>
            </label>
            <input
              {...register("title")}
              type="text"
              placeholder="e.g. Arjun & Priya Wedding"
              className={`w-full h-[48px] rounded-sm border bg-canvas px-4 text-[14px] font-medium text-ink outline-none transition-all placeholder:text-ink-muted focus:border-primary focus:ring-3 focus:ring-primary/12 ${
                errors.title ? "border-danger" : "border-line"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-[12px] font-semibold text-danger">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Brief details about this photography event..."
              className="w-full rounded-sm border border-line bg-canvas p-3 text-[14px] font-medium text-ink outline-none transition-all placeholder:text-ink-muted focus:border-primary focus:ring-3 focus:ring-primary/12"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[13px] font-semibold text-ink">Team Members</label>
              {selectedTeam.length > 0 && (
                <span className="text-[12px] font-semibold text-primary">
                  {selectedTeam.length} selected
                </span>
              )}
            </div>

            {isLoadingTeam ? (
              <div className="p-4 text-center text-[13px] text-ink-muted">Loading team members...</div>
            ) : (teamMembers as User[]).length === 0 ? (
              <div className="rounded-sm border border-dashed border-line p-4 text-center text-[12.5px] text-ink-muted">
                No team members available.
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-sm border border-line p-2 bg-surface">
                {(teamMembers as User[]).map((member: User) => {
                  const isSelected = selectedTeam.includes(member._id);
                  return (
                    <div
                      key={member._id}
                      onClick={() => toggleMember(member._id)}
                      className={`flex items-center justify-between p-2.5 rounded-sm cursor-pointer transition-colors ${
                        isSelected ? "bg-primary-soft border border-primary/30" : "hover:bg-canvas"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary-soft text-[12px] font-semibold text-primary">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-ink leading-none">{member.name}</p>
                          <p className="text-[11px] text-ink-muted">{member.email}</p>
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
                type="submit"
                isLoading={createEventMutation.isPending}
                loadingText="Creating..."
              >
                Create Event
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
