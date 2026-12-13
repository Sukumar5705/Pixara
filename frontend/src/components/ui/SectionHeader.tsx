import { Link } from "react-router-dom";

interface SectionHeaderProps {
  title: string;
  /** Right-hand link */
  to?: string;
  linkLabel?: string;
  /** Right-hand mono metadata */
  meta?: string;
  id?: string;
}

/** Section title with a hard ink rule below, as in the contact-sheet reference. */
export const SectionHeader = ({ title, to, linkLabel, meta, id }: SectionHeaderProps) => (
  <div className="flex items-center justify-between gap-4 border-b border-ink pb-2">
    <h2 id={id} className="section-title">{title}</h2>
    {to && linkLabel && (
      <Link to={to} className="font-mono text-[11px] font-medium uppercase text-primary hover:underline">
        {linkLabel} →
      </Link>
    )}
    {meta && <span className="meta">{meta}</span>}
  </div>
);
