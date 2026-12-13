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
        className="fixed inset-0 bg-black/45 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-[520px] rounded-[24px] bg-white p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.16)] transition-all animate-fade-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E6E2E0]">
          <div>
            <h2 className="text-[20px] font-semibold text-[#19141A]">Create Event</h2>
            <p className="text-[13px] text-[#5E565D] mt-0.5">
              Create a new photography event for your team.
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#7B737A] hover:bg-[#EDEAE8] hover:text-[#19141A] transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4 overflow-y-auto pr-1">
          {createEventMutation.isError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-[13px] text-red-600">
              {(createEventMutation.error as Error)?.message || "Failed to create event. Please try again."}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-semibold text-[#19141A] mb-1.5">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              {...register("title")}
              type="text"
              placeholder="e.g. Arjun & Priya Wedding"
              className={`w-full h-[48px] rounded-md border bg-white px-4 text-[14px] font-medium text-[#19141A] outline-none transition-all placeholder:text-[#A39BA0] focus:border-[#8E2A3B] focus:ring-3 focus:ring-[#8E2A3B]/12 ${
                errors.title ? "border-red-500" : "border-[#E6E2E0]"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-[12px] font-semibold text-red-500">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#19141A] mb-1.5">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Brief details about this photography event..."
              className="w-full rounded-md border border-[#E6E2E0] bg-white p-3 text-[14px] font-medium text-[#19141A] outline-none transition-all placeholder:text-[#A39BA0] focus:border-[#8E2A3B] focus:ring-3 focus:ring-[#8E2A3B]/12"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[13px] font-semibold text-[#19141A]">Team Members</label>
              {selectedTeam.length > 0 && (
                <span className="text-[12px] font-semibold text-[#8E2A3B]">
                  {selectedTeam.length} selected
                </span>
              )}
            </div>

            {isLoadingTeam ? (
              <div className="p-4 text-center text-[13px] text-[#7B737A]">Loading team members...</div>
            ) : (teamMembers as User[]).length === 0 ? (
              <div className="rounded-md border border-dashed border-[#E6E2E0] p-4 text-center text-[12.5px] text-[#7B737A]">
                No team members available.
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-md border border-[#E6E2E0] p-2 bg-[#FAF9F8]">
                {(teamMembers as User[]).map((member: User) => {
                  const isSelected = selectedTeam.includes(member._id);
                  return (
                    <div
                      key={member._id}
                      onClick={() => toggleMember(member._id)}
                      className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors ${
                        isSelected ? "bg-[#F6E9EB] border border-[#8E2A3B]/30" : "hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8E2A3B]/10 text-[12px] font-semibold text-[#8E2A3B]">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-[#19141A] leading-none">{member.name}</p>
                          <p className="text-[11px] text-[#7B737A]">{member.email}</p>
                        </div>
                      </div>
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                          isSelected
                            ? "bg-[#8E2A3B] border-[#8E2A3B] text-white"
                            : "border-[#D8D2CF] bg-white"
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

          <div className="pt-4 border-t border-[#E6E2E0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[44px] px-5 rounded-md text-[14px] font-semibold text-[#5E565D] hover:bg-[#F1EEEC] transition-colors"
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
