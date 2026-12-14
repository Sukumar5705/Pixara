import React from "react";
import { Plus } from "lucide-react";

const FAQ = [
    { q: "How do my clients open a gallery?", a: "You publish the event and send them the gallery link together with the 6-digit PIN. They type the PIN to unlock the photographs." },
    { q: "Can I see a gallery's PIN again?", a: "No. The PIN is shown once when you publish. If you need a new one, republish the gallery and Pixara issues a fresh PIN." },
    { q: "Which files can I upload?", a: "Images only: JPEG, PNG, WebP and HEIC, up to 50 MB per file." },
    { q: "Can I switch a gallery off?", a: "Yes. Deactivate it at any time, and republish when you want it live again." },
    { q: "Who can do what?", a: "Admins add team members and manage galleries. Team members work on the events they are assigned to." },
];

/** Native <details> accordion: keyboard and screen-reader friendly with no JS. */
const FaqSection: React.FC = () => (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-14 border-t border-line bg-surface">
        <div className="mx-auto grid max-w-[1220px] gap-10 px-4 py-14 md:px-8 lg:grid-cols-12 lg:py-20">
            <header className="lg:col-span-4">
                <p className="label text-primary">FAQ</p>
                <h2 id="faq-heading" className="mt-2 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[34px]">
                    Questions photographers ask first.
                </h2>
            </header>
            <div className="border-t border-line lg:col-span-8">
                {FAQ.map(({ q, a }) => (
                    <details key={q} className="group border-b border-line">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold marker:content-none [&::-webkit-details-marker]:hidden">
                            {q}
                            <Plus size={16} className="shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                        </summary>
                        <p className="max-w-[640px] pb-5 text-[14px] leading-[1.65] text-ink-secondary">{a}</p>
                    </details>
                ))}
            </div>
        </div>
    </section>
);

export default FaqSection;