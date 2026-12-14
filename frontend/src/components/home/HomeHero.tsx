import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ContactSheet from "../../pages/auth/ContactSheet";

const primary =
    "inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-hover";
const quiet =
    "inline-flex h-11 items-center rounded-sm border border-line bg-canvas px-5 text-[13px] font-semibold transition-colors hover:bg-gridcell";

/** Homepage hero: headline and actions on the left, illustrated workflow on the right. */
const HomeHero: React.FC = () => (
    <section className="relative overflow-hidden border-b border-line">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1220px] items-center gap-10 px-4 py-12 md:px-8 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="lg:col-span-6">
                <p className="label text-primary">Private galleries for event photographers</p>
                <h1 className="mt-3 font-display text-[36px] font-bold leading-[1.06] tracking-[-0.025em] lg:text-[56px]">
                    From the shoot to your client, in one private link.
                </h1>
                <p className="mt-5 max-w-[520px] text-[15px] leading-[1.65] text-ink-secondary lg:text-[16px]">
                    Upload event photographs, pick the keepers with your team, and publish a gallery your client opens with a 6-digit PIN. No attachments, no shared drives.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                    <Link to="/register" className={primary}>Create account <ArrowRight size={15} /></Link>
                    <a href="#workflow" className={quiet}>See how it works</a>
                </div>
                <dl className="mt-9 grid max-w-[520px] grid-cols-3 divide-x divide-line border border-line bg-canvas">
                    {[["50 MB", "per photo"], ["6 digits", "client PIN"], ["2 roles", "admin and team"]].map(([a, b]) => (
                        <div key={a} className="px-4 py-3">
                            <dt className="font-display text-[18px] font-bold leading-none">{a}</dt>
                            <dd className="mt-1 font-mono text-[10px] uppercase text-ink-muted">{b}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div className="lg:col-span-6">
                <div className="wash border border-line p-4 sm:p-6">
                    <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase text-ink-muted">
                        <span>Workflow</span>
                        <span>04 steps</span>
                    </div>
                    <ContactSheet compact />
                </div>
            </div>
        </div>
    </section>
);

export default HomeHero;