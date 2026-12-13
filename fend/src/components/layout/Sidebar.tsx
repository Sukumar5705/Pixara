import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Home, CalendarDays, Users, LayoutGrid, Settings, LogOut, ChevronsUpDown } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { Logo } from "../brand/Logo";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  to: string;
}
interface NavSection {
  group?: string;
  items: NavItem[];
}

const ICON = 17;

const adminSections: NavSection[] = [
  { items: [{ label: "Dashboard", icon: <Home size={ICON} />, to: "/app/dashboard" }] },
  {
    group: "Studio",
    items: [
      { label: "Events", icon: <CalendarDays size={ICON} />, to: "/app/events" },
      { label: "Team", icon: <Users size={ICON} />, to: "/app/team" },
    ],
  },
  {
    group: "Delivery",
    items: [{ label: "Client galleries", icon: <LayoutGrid size={ICON} />, to: "/app/galleries" }],
  },
];

const teamSections: NavSection[] = [
  { items: [{ label: "Dashboard", icon: <Home size={ICON} />, to: "/app/dashboard" }] },
  {
    group: "My work",
    items: [{ label: "Assigned events", icon: <CalendarDays size={ICON} />, to: "/app/events" }],
  },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative flex items-center gap-3 rounded-md px-3 py-2 text-[14px] font-medium transition-colors duration-150 ${
    isActive
      ? "bg-white/[0.07] text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-[#D8526A]"
      : "text-white/55 hover:bg-white/[0.04] hover:text-white"
  }`;

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar = ({ onClose }: SidebarProps) => {
  const { user, isAdmin, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const sections = isAdmin ? adminSections : teamSections;

  useEffect(() => {
    if (!isPopoverOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popoverRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setIsPopoverOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsPopoverOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isPopoverOpen]);

  const handleLogout = () => {
    setIsPopoverOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col bg-ink">
      <div className="px-6 pb-6 pt-7">
        <Logo tone="light" size={30} />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-2" onClick={onClose} aria-label="Main">
        {sections.map((section, si) => (
          <div key={si}>
            {section.group && (
              <p className="mb-1.5 px-3 text-[12px] font-medium text-white/35">{section.group}</p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className={navLinkClass} end={item.to === "/app/dashboard"}>
                    <span className="shrink-0">{item.icon}</span>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-white/10 p-3">
        <button
          ref={triggerRef}
          onClick={() => setIsPopoverOpen(!isPopoverOpen)}
          className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-white/[0.05]"
          aria-expanded={isPopoverOpen}
          aria-haspopup="true"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F2F0] text-[12px] font-semibold text-ink">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-medium text-white">{user?.name ?? "User"}</span>
            <span className="block text-[12px] text-white/45">{isAdmin ? "Admin" : "Team member"}</span>
          </span>
          <ChevronsUpDown size={14} className="text-white/40" />
        </button>

        {isPopoverOpen && (
          <div
            ref={popoverRef}
            className="absolute bottom-full left-3 right-3 z-50 mb-2 rounded-lg border border-white/10 bg-[#2A232C] p-1.5 shadow-xl"
          >
            <NavLink
              to="/app/settings"
              onClick={() => setIsPopoverOpen(false)}
              className="flex items-center gap-3 rounded-md px-2.5 py-2 text-[13.5px] text-white/80 hover:bg-white/[0.06] hover:text-white"
            >
              <Settings size={15} /> Settings
            </NavLink>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-[13.5px] text-white/80 hover:bg-white/[0.06] hover:text-white"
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
