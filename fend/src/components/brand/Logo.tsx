import React from "react";

/** Viewfinder corners around a safelight dot. */
export const LogoMark: React.FC<{ size?: number; tone?: "dark" | "light" }> = ({
  size = 28,
  tone = "dark",
}) => {
  const bg = tone === "dark" ? "#19141A" : "#F4F2F0";
  const fg = tone === "dark" ? "#F4F2F0" : "#19141A";
  const dot = tone === "dark" ? "#D8526A" : "#8E2A3B";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill={bg} />
      <g fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round">
        <path d="M8 13V8h5M19 8h5v5M24 19v5h-5M13 24H8v-5" />
      </g>
      <circle cx="16" cy="16" r="3.4" fill={dot} />
    </svg>
  );
};

export const Logo: React.FC<{ tone?: "dark" | "light"; size?: number }> = ({
  tone = "dark",
  size = 28,
}) => (
  <span className="inline-flex items-center gap-2.5">
    <LogoMark size={size} tone={tone} />
    <span
      className={`font-display text-[21px] font-semibold leading-none ${
        tone === "dark" ? "text-ink" : "text-[#F4F2F0]"
      }`}
    >
      Pixara
    </span>
  </span>
);
