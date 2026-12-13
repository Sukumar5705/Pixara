import { useLocation } from "react-router-dom";

const sectionNames: Record<string, string> = {
  "/app/dashboard": "Dashboard",
  "/app/events": "Events",
  "/app/team": "Team",
  "/app/galleries": "Client galleries",
  "/app/settings": "Settings",
};

const Topbar = () => {
  const { pathname } = useLocation();
  const name =
    sectionNames[pathname] ?? (pathname.startsWith("/app/events/") ? "Events" : "Pixara");
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-paper/90 px-8 backdrop-blur">
      <p className="text-[13.5px] font-medium text-ink">{name}</p>
      <p className="text-[13px] text-muted">{today}</p>
    </header>
  );
};

export default Topbar;
