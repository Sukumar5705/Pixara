import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  UserPlus,
  X,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEvents } from "../../hooks/useEvents";
import { TopbarActions } from "../../components/ui/TopbarActions";
import { SectionHeader } from "../../components/ui/SectionHeader";
import { Button } from "../../components/ui/Button";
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
    `w-full h-10 rounded-sm border bg-canvas px-4 text-[14px] font-medium text-ink outline-none transition-all placeholder:text-ink-muted focus:border-primary focus:ring-2 focus:ring-primary/15 ${
      hasError ? "border-danger" : "border-line"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} />
      <div
        className="relative w-full max-w-[440px] rounded-sm animate-modal bg-canvas shadow-[0_8px_32px_rgba(9,9,11,0.16)] animate-fade-up"
        role="dialog"
        aria-modal="true"
        aria-label="Add Team Member"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2">
            <UserPlus size={17} className="text-primary" />
            <h2 className="text-[15px] font-semibold text-ink">Add Team Member</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-sm hover:bg-surface text-ink-muted"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="px-6 py-5 space-y-4">
          {apiError && (
            <div className="flex items-start gap-2.5 rounded-sm border border-danger/30 bg-danger/8 p-3 text-[13px] font-medium text-danger">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-secondary">Full Name</label>
            <input
              {...register("name")}
              placeholder="Jane Doe"
              className={inputClass(!!errors.name)}
            />
            {errors.name && (
              <p className="mt-1 text-[11.5px] text-danger">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-secondary">Email Address</label>
            <input
              {...register("email")}
              type="email"
              placeholder="jane@example.com"
              className={inputClass(!!errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-[11.5px] text-danger">{errors.email.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-secondary">Password</label>
              <input
                {...register("password")}
                type="password"
                placeholder="Min. 6 characters"
                className={inputClass(!!errors.password)}
              />
              {errors.password && (
                <p className="mt-1 text-[11.5px] text-danger">{errors.password.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-secondary">Confirm</label>
              <input
                {...register("confirmPassword")}
                type="password"
                placeholder="Repeat password"
                className={inputClass(!!errors.confirmPassword)}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-[11.5px] text-danger">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <p className="text-[12px] text-ink-muted">
            The new member will be created with the <strong>Team</strong> role and can be assigned to events.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-10 rounded-sm border border-line bg-canvas text-[13.5px] font-semibold text-ink-secondary hover:bg-surface transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-10 rounded-sm bg-primary text-[13.5px] font-semibold text-white hover:bg-primary-hover disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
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

// ─── Main Page ────────────────────────────────────────────────────────────────

const initialsOf = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "–";

const TeamPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data: members, isLoading, isError, refetch } = useQuery<User[]>({
    queryKey: ["team-members"],
    queryFn: () => eventsApi.getTeamMembers(),
  });
  const { data: events } = useEvents();

  const assigned = (id: string) =>
    (events ?? []).filter((e) => (e.teamMembers ?? []).some((m) => (typeof m === "string" ? m : m._id) === id)).length;

  const openModal = () => { setSuccessMsg(null); setIsModalOpen(true); };

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-8">
      <TopbarActions>
        <Button size="sm" fullWidth={false} onClick={openModal}>
          <UserPlus size={14} /> Add member
        </Button>
      </TopbarActions>

      {successMsg && (
        <div role="status" className="flex items-start gap-2.5 border border-success/30 bg-success-soft p-3 text-[13px] font-medium text-success">
          <ShieldCheck size={15} className="mt-0.5 shrink-0" />
          {successMsg}
        </div>
      )}

      <SectionHeader title="Member index" meta={isLoading ? "–" : `${members?.length ?? 0} MEMBERS`} />

      {isError && (
        <div className="border border-line p-8">
          <p className="flex items-center gap-2 text-[14px] font-semibold"><AlertCircle size={15} className="text-danger" /> Team members didn't load.</p>
          <p className="mt-1 text-[13px] text-ink-secondary">Check your connection, then try again.</p>
          <Button variant="quiet" size="sm" fullWidth={false} className="mt-4" onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      {!isError && (
        <div className="overflow-x-auto rounded-sm border border-line">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="border-b border-line bg-gridcell font-mono text-[10px] uppercase text-ink-secondary">
              <tr>
                <th className="px-4 py-2 font-medium">Member</th>
                <th className="px-4 py-2 font-medium">Email</th>
                <th className="px-4 py-2 font-medium">Role</th>
                <th className="px-4 py-2 font-medium">Added</th>
                <th className="px-4 py-2 text-right font-medium">Events</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {isLoading &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="h-7 animate-pulse bg-gridcell" /></td></tr>
                ))}
              {!isLoading &&
                (members ?? []).map((m) => (
                  <tr key={m._id} className="hover:bg-surface">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-line bg-gridcell font-mono text-[10px] font-medium">
                          {initialsOf(m.name)}
                        </span>
                        <span className="truncate text-[13px] font-medium">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] text-ink-secondary">{m.email}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] uppercase text-primary">{m.role}</td>
                    <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-ink-secondary">{fmtDate(m.createdAt)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums">{events ? assigned(m._id) : "–"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!isLoading && members?.length === 0 && (
            <div className="px-4 py-12 text-center">
              <p className="text-[14px] font-semibold">No team members yet</p>
              <p className="mx-auto mt-1 max-w-[320px] text-[13px] text-ink-secondary">
                Add photographers and editors so they can be assigned to events.
              </p>
              <Button size="sm" fullWidth={false} className="mt-4" onClick={openModal}>
                <UserPlus size={14} /> Add first member
              </Button>
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <AddMemberModal
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => setSuccessMsg("Team member added.")}
        />
      )}
    </div>
  );
};

export default TeamPage;
