import { useState } from "react";
import { Outlet } from "react-router-dom";
import { X } from "lucide-react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { TopbarSlotContext } from "../ui/topbarSlot";

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  return (
    <TopbarSlotContext.Provider value={{ slot, setSlot }}>
    <div className="flex h-screen w-screen overflow-hidden bg-canvas">
      {/* Desktop sidebar */}
      <div className="hidden h-full shrink-0 lg:flex">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="relative flex h-full animate-drawer">
            <Sidebar onClose={() => setMobileOpen(false)} />
            <button
              className="absolute right-[-44px] top-3 flex h-8 w-8 items-center justify-center rounded-sm bg-canvas"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div key={location.pathname} className="route-in"><Outlet /></div>
        </main>
      </div>
    </div>
    </TopbarSlotContext.Provider>
  );
};

export default AppLayout;
