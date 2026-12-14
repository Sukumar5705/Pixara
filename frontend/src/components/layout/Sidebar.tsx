import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, CalendarDays, Images, Users, Settings, LogOut } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useEvents } from "../../hooks/useEvents";
import { Logo } from "../brand/Logo";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  to: string;
  count?: number;
}

const ICON = 16;

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] font-medium transition-all duration-200 ${
    isActive ? "bg-ink text-white shadow-[0_6px_14px_-6px_rgba(9,9,11,.5)]" : "text-ink-secondary hover:translate-x-0.5 hover:bg-gridcell hover:text-ink"
  }`;

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar = ({ onClose }: SidebarProps) => {
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();
  const { data: events } = useEvents();
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const items: NavItem[] = [
    { label: "Dashboard", icon: <LayoutDashboard size={ICON} />, to: "/app/dashboard" },
    { label: "Events", icon: <CalendarDays size={ICON} />, to: "/app/events", count: events?.length },
    ...(isAdmin
      ? [
          { label: "Galleries", icon: <Images size={ICON} />, to: "/app/galleries" },
          { label: "Team", icon: <Users size={ICON} />, to: "/app/team" },
        ]
      : []),
    { label: "Settings", icon: <Settings size={ICON} />, to: "/app/settings" },
  ];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col justify-between border-r border-line bg-surface">
      <div>
        <div className="flex h-14 items-center border-b border-line px-4">
          <Logo />
        </div>
        <nav className="space-y-0.5 p-2" onClick={onClose} aria-label="Main">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass} end={item.to === "/app/dashboard"}>
              <span className="shrink-0">{item.icon}</span>
              {item.label}
              {item.count !== undefined && <span className="ml-auto font-mono text-[11px] tabular-nums opacity-70">{item.count}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="relative border-t border-line p-3">
        <button
          ref={triggerRef}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center gap-2.5 rounded-sm p-1 text-left hover:bg-gridcell"
          aria-expanded={open}
          aria-haspopup="true"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-line bg-canvas font-mono text-[11px] font-medium">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-semibold text-ink">{user?.name ?? "User"}</span>
            <span className="block font-mono text-[10px] uppercase text-primary">{isAdmin ? "Admin" : "Team"}</span>
          </span>
        </button>

        {open && (
          <div
            ref={popRef}
            className="absolute bottom-full left-3 right-3 z-50 mb-1 rounded-sm border border-line bg-canvas p-1 shadow-[0_4px_16px_rgba(9,9,11,0.08)]"
          >
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-[13px] font-medium text-ink-secondary hover:bg-gridcell hover:text-ink"
            >
              <LogOut size={15} /> Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
