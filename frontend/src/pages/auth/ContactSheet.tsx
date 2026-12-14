import React from "react";
import { CurateArt, PublishArt, SelectArt, UploadArt } from "./AuthIllustrations";

const CARDS = [
  { n: "01", title: "Upload", note: "Bring in every frame", Art: UploadArt, bg: "bg-[#FBF3DC]" },
  { n: "02", title: "Curate", note: "Review on the shoot", Art: CurateArt, bg: "bg-primary-soft" },
  { n: "03", title: "Select", note: "Keep the best", Art: SelectArt, bg: "bg-[#FBF3DC]" },
  { n: "04", title: "Publish", note: "Share behind a PIN", Art: PublishArt, bg: "bg-primary-soft" },
];

/** Four illustrated workflow cards for the sign-in panel. */
const ContactSheet: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <ul className={`grid w-full max-w-[760px] grid-cols-2 gap-4 ${compact ? "" : "2xl:grid-cols-4"}`} aria-hidden="true">
    {CARDS.map(({ n, title, note, Art, bg }, i) => (
      <li
        key={n}
        className="reveal lift group overflow-hidden rounded-sm border border-line bg-canvas"
        style={{ "--i": i + 2 } as React.CSSProperties}
      >
        <div className={`${bg} aspect-[16/10] p-2 ${compact ? "" : "2xl:aspect-square 2xl:p-3"} transition-transform duration-500 group-hover:scale-[1.03]`}>
          <Art />
        </div>
        <div className="border-t border-line px-3 py-2.5">
          <p className="font-mono text-[10px] text-ink-muted">{n}</p>
          <p className="font-display text-[14px] font-bold leading-tight">{title}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">{note}</p>
        </div>
      </li>
    ))}
  </ul>
);

export default ContactSheet;