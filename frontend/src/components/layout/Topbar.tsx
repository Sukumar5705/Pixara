import { useContext } from "react";
import { useLocation, Link } from "react-router-dom";
import { TopbarSlotContext } from "../ui/topbarSlot";
import { Menu } from "lucide-react";

const titles: Record<string, { title: string; meta: string }> = {
  "/app/dashboard": { title: "Studio overview", meta: "Events, assets and galleries" },
  "/app/events": { title: "Events", meta: "Shoots and assignments" },
  "/app/team": { title: "Team", meta: "Members and access" },
  "/app/galleries": { title: "Galleries", meta: "Client delivery" },
  "/app/settings": { title: "Settings", meta: "Account" },
};

interface TopbarProps {
  onMenu?: () => void;
}

const Topbar = ({ onMenu }: TopbarProps) => {
  const { pathname } = useLocation();
  const { setSlot } = useContext(TopbarSlotContext);
  const isDetail = pathname.startsWith("/app/events/");
  const entry = isDetail ? { title: "Event", meta: "" } : titles[pathname] ?? { title: "Pixara", meta: "" };
  const code = isDetail ? `EVT_${pathname.split("/").pop()?.slice(-4).toUpperCase()}` : "";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-canvas px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {onMenu && (
          <button
            onClick={onMenu}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-line text-ink-secondary hover:bg-gridcell lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={16} />
          </button>
        )}
        {isDetail && (
          <Link to="/app/events" className="hidden font-mono text-[11px] font-medium uppercase text-ink-muted hover:text-ink sm:block">
            Events /
          </Link>
        )}
        <h1 className="truncate font-display text-[16px] font-bold uppercase tracking-tight">
          {isDetail ? code : entry.title}
        </h1>
        {entry.meta && <span className="hidden truncate text-[12px] text-ink-muted md:block">{entry.meta}</span>}
      </div>
      <div ref={setSlot} className="flex shrink-0 items-center gap-2" />
    </header>
  );
};

export default Topbar;
