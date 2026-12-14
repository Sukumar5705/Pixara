import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../brand/Logo";

const COLS = [
    {
        title: "Product",
        links: [
            { label: "Features", href: "#features" },
            { label: "How it works", href: "#workflow" },
            { label: "FAQ", href: "#faq" },
        ],
    },
];

const SiteFooter: React.FC = () => (
    <footer className="bg-primary text-white on-ink">
        <div className="mx-auto max-w-[1220px] px-4 py-14 md:px-8">
            <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-10 md:flex-row md:items-center">
                <div>
                    <h2 className="font-display text-[26px] font-bold leading-tight lg:text-[32px]">Ready for your next event?</h2>
                    <p className="mt-1.5 text-[14px] text-white/65">Create your studio workspace and publish your first gallery.</p>
                </div>
                <Link to="/register" className="inline-flex h-11 shrink-0 items-center rounded-sm bg-white px-5 text-[13px] font-semibold text-ink transition-colors hover:bg-primary-soft">
                    Create account
                </Link>
            </div>

            <div className="grid gap-10 py-10 md:grid-cols-12">
                <div className="md:col-span-5">
                    <Logo tone="light" />
                    <p className="mt-3 max-w-[340px] text-[13px] leading-[1.6] text-white/60">
                        Private, PIN-protected photo galleries for event photographers and their teams.
                    </p>
                </div>
                {COLS.map((c) => (
                    <nav key={c.title} aria-label={c.title} className="md:col-span-3 md:col-start-7">
                        <p className="font-mono text-[11px] uppercase text-white/45">{c.title}</p>
                        <ul className="mt-3 space-y-2">
                            {c.links.map((l) => (
                                <li key={l.label}><a href={l.href} className="text-[13px] text-white/80 transition-colors hover:text-white">{l.label}</a></li>
                            ))}
                        </ul>
                    </nav>
                ))}
                <nav aria-label="Account" className="md:col-span-3">
                    <p className="font-mono text-[11px] uppercase text-white/45">Account</p>
                    <ul className="mt-3 space-y-2">
                        <li><Link to="/login" className="text-[13px] text-white/80 transition-colors hover:text-white">Sign in</Link></li>
                        <li><Link to="/register" className="text-[13px] text-white/80 transition-colors hover:text-white">Create account</Link></li>
                    </ul>
                </nav>
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-white/15 pt-6 font-mono text-[11px] text-white/45 sm:flex-row">
                <span>© {new Date().getFullYear()} PIXARA</span>
                <span>Built for event photographers</span>
            </div>
        </div>
    </footer>
);

export default SiteFooter;