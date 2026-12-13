import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Users,
  UserPlus,
  Mail,
  X,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { eventsApi } from "../../api/events";
import { createUserByAdmin } from "../../api/auth";
import type { User } from "../../types";

// ─── Add Member Form ──────────────────────────────────────────────────────────

const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

interface AddMemberModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({ onClose, onSuccess }) => {
  const [apiError, setApiError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    try {
      await createUserByAdmin(data.name, data.email, data.password);
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setApiError(
        error.response?.data?.message ?? "Failed to create team member. Please try again."
      );
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full h-11 rounded-md border bg-white px-4 text-[14px] font-medium text-[#19141A] outline-none transition-all placeholder:text-[#A39BA0] focus:border-[#8E2A3B] focus:ring-2 focus:ring-[#8E2A3B]/15 ${
      hasError ? "border-[#C8461C]" : "border-[#E6E2E0]"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-[440px] rounded-lg bg-white shadow-[0_8px_40px_rgba(25,20,26,0.14)] animate-fade-up"
        role="dialog"
        aria-modal="true"
        aria-label="Add Team Member"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E2E0] px-6 py-4">
          <div className="flex items-center gap-2">
            <UserPlus size={17} className="text-[#8E2A3B]" />
            <h2 className="text-[15px] font-semibold text-[#19141A]">Add Team Member</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#F6F4F3] text-[#7B737A]"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="px-6 py-5 space-y-4">
          {apiError && (
            <div className="flex items-start gap-2.5 rounded-md border border-[#C8461C]/30 bg-[#C8461C]/8 p-3 text-[13px] font-medium text-[#C8461C]">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-[#5E565D]">Full Name</label>
            <input
              {...register("name")}
              placeholder="Jane Doe"
              className={inputClass(!!errors.name)}
            />
            {errors.name && (
              <p className="mt-1 text-[11.5px] text-[#C8461C]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-[#5E565D]">Email Address</label>
            <input
              {...register("email")}
              type="email"
              placeholder="jane@example.com"
              className={inputClass(!!errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-[11.5px] text-[#C8461C]">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[#5E565D]">Password</label>
              <input
                {...register("password")}
                type="password"
                placeholder="Min. 6 characters"
                className={inputClass(!!errors.password)}
              />
              {errors.password && (
                <p className="mt-1 text-[11.5px] text-[#C8461C]">{errors.password.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[#5E565D]">Confirm</label>
              <input
                {...register("confirmPassword")}
                type="password"
                placeholder="Repeat password"
                className={inputClass(!!errors.confirmPassword)}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-[11.5px] text-[#C8461C]">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <p className="text-[12px] text-[#7B737A]">
            The new member will be created with the <strong>Team</strong> role and can be assigned to events.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-md border border-[#E6E2E0] bg-white text-[13.5px] font-semibold text-[#5E565D] hover:bg-[#F6F4F3] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-11 rounded-md bg-[#8E2A3B] text-[13.5px] font-semibold text-white hover:bg-[#741F2F] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Creating…
                </>
              ) : (
                "Add Member"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Member Card ──────────────────────────────────────────────────────────────

const MemberCard: React.FC<{ member: User; eventCount?: number }> = ({ member, eventCount }) => {
  const initials = member.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-4 rounded-lg border border-[#E6E2E0] bg-white p-4 shadow-[0_2px_8px_rgba(25,20,26,0.04)]">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8E2A3B]/10 text-[14px] font-semibold text-[#8E2A3B]">
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-semibold text-[#19141A] truncate">{member.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Mail size={11} className="text-[#7B737A] shrink-0" />
          <p className="text-[12px] text-[#5E565D] truncate">{member.email}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#8E2A3B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#8E2A3B]">
          <ShieldCheck size={10} />
          Team
        </span>
        {eventCount !== undefined && (
          <span className="text-[11px] text-[#7B737A]">
            {eventCount} {eventCount === 1 ? "event" : "events"}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const SkeletonCard: React.FC = () => (
  <div className="flex items-center gap-4 rounded-lg border border-[#E6E2E0] bg-white p-4 animate-pulse">
    <div className="h-11 w-11 rounded-full bg-[#E6E2E0]" />
    <div className="flex-1 space-y-2">
      <div className="h-4 w-32 rounded bg-[#E6E2E0]" />
      <div className="h-3 w-48 rounded bg-[#E6E2E0]" />
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const TeamPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    data: members,
    isLoading,
    isError,
    refetch,
  } = useQuery<User[]>({
    queryKey: ["team-members"],
    queryFn: () => eventsApi.getTeamMembers(),
  });

  return (
    <div className="p-6 xl:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold text-[#7B737A]">
            Admin
          </p>
          <h1 className="font-display font-medium mt-0.5 text-[32px] text-[#19141A]">
            Team Members
          </h1>
          <p className="mt-1 text-[14px] text-[#5E565D]">
            Manage photographers and editors who collaborate on events.
          </p>
        </div>
        <button
          onClick={() => { setSuccessMsg(null); setIsModalOpen(true); }}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#8E2A3B] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#741F2F] transition-colors"
        >
          <UserPlus size={15} />
          Add Team Member
        </button>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#2F7D6D]/30 bg-[#E8F2EF] p-3.5 text-[13px] font-medium text-[#2F7D6D]">
          <ShieldCheck size={15} className="mt-0.5 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E6E2E0] bg-white py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-100 text-red-500 mb-3">
            <AlertCircle size={22} />
          </div>
          <p className="text-[14px] font-semibold text-[#19141A]">Unable to load team members</p>
          <p className="text-[12.5px] text-[#5E565D] mt-1 mb-4">
            Something went wrong while fetching the team list.
          </p>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 rounded-md border border-[#E6E2E0] bg-white px-4 py-2 text-[13px] font-semibold text-[#19141A] hover:bg-[#F6F4F3]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && members?.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E6E2E0] bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EDEAE8] text-[#7B737A] mb-4">
            <Users size={22} />
          </div>
          <p className="text-[14.5px] font-semibold text-[#19141A]">No team members yet</p>
          <p className="text-[13px] text-[#5E565D] mt-1 mb-5 max-w-[280px]">
            Add photographers and editors to collaborate on your events.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-[#8E2A3B] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#741F2F] transition-colors"
          >
            <UserPlus size={15} />
            Add First Member
          </button>
        </div>
      )}

      {/* Member grid */}
      {!isLoading && !isError && members && members.length > 0 && (
        <>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[#5E565D]">
              {members.length} {members.length === 1 ? "member" : "members"}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <MemberCard key={m._id} member={m} />
            ))}
          </div>
        </>
      )}

      {/* Modal */}
      {isModalOpen && (
        <AddMemberModal
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => setSuccessMsg("Team member added successfully.")}
        />
      )}
    </div>
  );
};

export default TeamPage;
