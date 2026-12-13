import React from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  ShieldCheck,
  LogOut,
  Camera,
  Calendar,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";

// ─── Info Row ─────────────────────────────────────────────────────────────────

const InfoRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 py-4 border-b border-[#EDEAE8] last:border-b-0">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EDEAE8] text-[#7B737A]">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[11.5px] font-semibold text-[#7B737A] mb-0.5">
        {label}
      </p>
      <p className="text-[14px] font-semibold text-[#19141A] truncate">{value}</p>
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const SettingsPage: React.FC = () => {
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="p-6 xl:p-8">
      {/* Header */}
      <div className="mb-7">
        <p className="text-[11px] font-semibold text-[#7B737A]">
          Account
        </p>
        <h1 className="font-display font-medium mt-0.5 text-[32px] text-[#19141A]">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-[#5E565D]">
          Your profile and account information.
        </p>
      </div>

      <div className="max-w-[600px] space-y-5">
        {/* Profile card */}
        <div className="rounded-lg border border-[#E6E2E0] bg-white shadow-[0_2px_12px_rgba(25,20,26,0.04)]">
          {/* Avatar section */}
          <div className="flex items-center gap-5 p-6 border-b border-[#E6E2E0]">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#8E2A3B] text-[20px] font-semibold text-white">
              {initials}
            </div>
            <div>
              <p className="text-[18px] font-semibold text-[#19141A]">
                {user?.name ?? "User"}
              </p>
              <span
                className={`inline-flex items-center gap-1.5 mt-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                  isAdmin
                    ? "bg-[#8E2A3B]/10 text-[#8E2A3B]"
                    : "bg-[#EDEAE8] text-[#5E565D]"
                }`}
              >
                <ShieldCheck size={11} />
                {isAdmin ? "Administrator" : "Team Member"}
              </span>
            </div>
          </div>

          {/* Info rows */}
          <div className="px-6">
            <InfoRow
              icon={<User size={16} />}
              label="Full Name"
              value={user?.name ?? "—"}
            />
            <InfoRow
              icon={<Mail size={16} />}
              label="Email Address"
              value={user?.email ?? "—"}
            />
            <InfoRow
              icon={<ShieldCheck size={16} />}
              label="Role"
              value={isAdmin ? "Administrator" : "Team Member"}
            />
            {memberSince && (
              <InfoRow
                icon={<Calendar size={16} />}
                label="Member Since"
                value={memberSince}
              />
            )}
          </div>
        </div>

        {/* Note about editing */}
        <div className="flex items-start gap-3 rounded-md border border-[#E6E2E0] bg-[#F6F4F3] px-4 py-3.5">
          <Camera size={15} className="text-[#7B737A] shrink-0 mt-0.5" />
          <p className="text-[12.5px] text-[#5E565D] leading-relaxed">
            Profile editing is managed by your administrator. Contact your admin if you need to update your name, email, or password.
          </p>
        </div>

        {/* Danger zone */}
        <div className="rounded-lg border border-[#E6E2E0] bg-white shadow-[0_2px_12px_rgba(25,20,26,0.04)] p-6">
          <h2 className="text-[14px] font-semibold text-[#19141A] mb-1">Session</h2>
          <p className="text-[13px] text-[#5E565D] mb-5">
            You are currently signed in as <strong>{user?.name}</strong>. Sign out to end your session.
          </p>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-5 py-2.5 text-[13.5px] font-semibold text-red-600 hover:bg-red-100 transition-colors"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
