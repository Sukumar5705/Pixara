import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../brand/Logo";

const NAV = [
  { href: "#features", label: "Features" },
  { href: "#workflow", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

const btn =
  "inline-flex h-8 items-center whitespace-nowrap rounded-sm px-3 text-[11px] font-semibold uppercase tracking-wider transition-colors sm:px-3.5 sm:text-[12px]";

/** Sticky 56px header for signed-out pages: logo, section links, sign in / create account. */
const PublicHeader: React.FC = () => (
  <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
    <div className="mx-auto flex h-14 max-w-[1220px] items-center justify-between gap-4 px-4 md:px-8">
      <div className="flex items-center gap-10">
        <Link to="/" aria-label="Pixara home"><Logo tone="dark" /></Link>
        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-sm px-3 py-1.5 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-gridcell hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
      </div>
      <nav aria-label="Primary" className="flex items-center gap-1.5">
        <Link to="/login" className={`${btn} border border-line text-ink hover:bg-gridcell`}>Sign in</Link>
        <Link to="/register" className={`${btn} bg-primary text-white hover:bg-primary-hover`}>Create account</Link>
      </nav>
    </div>
  </header>
);

export default PublicHeader;