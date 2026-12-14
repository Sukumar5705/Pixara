import React from "react";
import { CalendarDays, CheckSquare, KeyRound, ShieldOff, UploadCloud, Users } from "lucide-react";

const FEATURES = [
    { icon: CalendarDays, title: "Event workspaces", body: "One place per shoot for its status, description, photographs and assigned team." },
    { icon: UploadCloud, title: "Direct uploads", body: "Drag in JPEG, PNG, WebP or HEIC files up to 50 MB each and follow progress as they land." },
    { icon: CheckSquare, title: "Selection and curation", body: "Mark the frames you want to deliver and keep a running count of selected photographs." },
    { icon: KeyRound, title: "PIN-protected galleries", body: "Publish a private link. Clients unlock it with a 6-digit PIN that is shown to you once." },
    { icon: Users, title: "Team roles", body: "Add members as admin or team, and assign them to the events they work on." },
    { icon: ShieldOff, title: "Stay in control", body: "Deactivate a gallery at any time, or republish it to issue a fresh PIN." },
];

/** Six verified capabilities in a ruled grid. */
const FeaturesSection: React.FC = () => (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-14 bg-canvas">
        <div className="mx-auto max-w-[1220px] px-4 py-14 md:px-8 lg:py-20">
            <header className="mb-10 max-w-[620px]">
                <p className="label text-primary">Features</p>
                <h2 id="features-heading" className="mt-2 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[36px]">
                    Everything a shoot needs, nothing it doesn't.
                </h2>
            </header>
            <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map(({ icon: Icon, title, body }) => (
                    <li key={title} className="group border-b border-r border-line p-6 transition-colors duration-300 hover:bg-surface">
                        <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-sm border border-line bg-primary-soft text-primary transition-colors group-hover:border-primary">
                            <Icon size={18} />
                        </span>
                        <h3 className="font-display text-[17px] font-semibold">{title}</h3>
                        <p className="mt-1.5 text-[13px] leading-[1.6] text-ink-secondary">{body}</p>
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default FeaturesSection;