import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Event, EventStatus } from "../../types/event";
import { useUpdateEvent } from "../../hooks/useEvents";
import { Button } from "../ui/Button";

const editEventSchema = z.object({
  title: z.string().min(1, "Event title is required").trim(),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "published"]).optional(),
});

type EditEventFormData = z.infer<typeof editEventSchema>;

interface EditEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

export const EditEventModal: React.FC<EditEventModalProps> = ({ isOpen, onClose, event }) => {
  const updateEventMutation = useUpdateEvent();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditEventFormData>({
    resolver: zodResolver(editEventSchema),
    defaultValues: {
      title: event.title,
      description: event.description || "",
      status: event.status || "draft",
    },
  });

  useEffect(() => {
    if (isOpen && event) {
      reset({
        title: event.title,
        description: event.description || "",
        status: event.status || "draft",
      });
    }
  }, [isOpen, event, reset]);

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

  const onSubmit = async (data: EditEventFormData) => {
    try {
      await updateEventMutation.mutateAsync({
        id: event._id,
        data: {
          title: data.title,
          description: data.description,
          status: data.status as EventStatus,
        },
      });
      onClose();
    } catch {
      // Error handled by mutation state
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 animate-overlay"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-[520px] rounded-lg animate-modal shadow-[0_8px_32px_rgba(9,9,11,0.16)] bg-canvas p-6 sm:p-8  transition-all animate-fade-up">
        <div className="flex items-start justify-between pb-4 border-b border-line">
          <div>
            <h2 className="text-[20px] font-semibold text-ink">Edit Event</h2>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              Update details for {event.title}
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

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {updateEventMutation.isError && (
            <div className="rounded-sm border border-danger/30 bg-danger-soft p-3 text-[13px] text-danger">
              {(updateEventMutation.error as Error)?.message || "Unable to update event."}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">
              Event Title <span className="text-danger">*</span>
            </label>
            <input
              {...register("title")}
              type="text"
              className={`w-full h-[48px] rounded-sm border bg-canvas px-4 text-[14px] font-medium text-ink outline-none transition-all placeholder:text-ink-muted focus:border-primary focus:ring-3 focus:ring-primary/12 ${errors.title ? "border-danger" : "border-line"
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
              className="w-full rounded-sm border border-line bg-canvas p-3 text-[14px] font-medium text-ink outline-none transition-all placeholder:text-ink-muted focus:border-primary focus:ring-3 focus:ring-primary/12"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-ink mb-1.5">Status</label>
            <select
              {...register("status")}
              className="w-full h-[48px] rounded-sm border border-line bg-canvas px-4 text-[14px] font-medium text-ink outline-none transition-all focus:border-primary focus:ring-3 focus:ring-primary/12"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="pt-4 border-t border-line flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-sm text-[14px] font-semibold text-ink-secondary hover:bg-gridcell transition-colors"
            >
              Cancel
            </button>
            <div className="w-auto">
              <Button type="submit" isLoading={updateEventMutation.isPending} loadingText="Saving..."  >  Save Changes  </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
