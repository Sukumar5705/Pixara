import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { SectionHeader } from "../../components/ui/SectionHeader";
import { Button } from "../../components/ui/Button";

const Row: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[200px_1fr] sm:items-center sm:gap-4">
    <dt className="label">{label}</dt>
    <dd className={`truncate text-[13px] font-medium ${mono ? "font-mono text-[12px]" : ""}`}>{value}</dd>
  </div>
);

const SettingsPage: React.FC = () => {
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()
    : null;

  return (
    <div className="max-w-[760px] space-y-8 p-4 sm:p-6 lg:p-8">
      <section className="space-y-3" aria-labelledby="profile-h">
        <SectionHeader id="profile-h" title="Profile" />
        <div className="rounded-sm border border-line">
          <div className="flex items-center gap-4 border-b border-line bg-surface p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-primary font-display text-[16px] font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-[16px] font-bold">{user?.name ?? "User"}</p>
              <p className="font-mono text-[11px] uppercase text-primary">{isAdmin ? "Administrator" : "Team member"}</p>
            </div>
          </div>
          <dl className="divide-y divide-line">
            <Row label="Full name" value={user?.name ?? "—"} />
            <Row label="Email" value={user?.email ?? "—"} mono />
            <Row label="Role" value={isAdmin ? "Administrator" : "Team member"} />
            {memberSince && <Row label="Member since" value={memberSince} mono />}
          </dl>
        </div>
        <p className="text-[12px] leading-relaxed text-ink-muted">
          Profile changes are made by an administrator. Ask them if you need to update your name, email or password.
        </p>
      </section>

      <section className="space-y-3" aria-labelledby="session-h">
        <SectionHeader id="session-h" title="Session" />
        <div className="flex flex-col gap-4 rounded-sm border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-ink-secondary">
            Signed in as <strong className="font-semibold text-ink">{user?.name}</strong>. Sign out to end this session on this device.
          </p>
          <Button variant="quiet" size="sm" fullWidth={false} onClick={handleLogout} className="shrink-0 border-danger/30 text-danger hover:bg-danger-soft">
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
