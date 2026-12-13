import React from "react";

/** Brand mark: a solid Deep Petrol square. */
export const LogoMark: React.FC<{ size?: number; tone?: "dark" | "light" }> = ({ size = 10, tone = "dark" }) => (
  <span
    aria-hidden="true"
    style={{ width: size, height: size }}
    className={`inline-block shrink-0 ${tone === "dark" ? "bg-primary" : "bg-primary-glow"}`}
  />
);

/** Wordmark: square + PIXARA in Instrument Sans caps. */
export const Logo: React.FC<{ tone?: "dark" | "light"; size?: number }> = ({ tone = "dark", size = 10 }) => (
  <span className="inline-flex items-center gap-2">
    <LogoMark size={size} tone={tone} />
    <span
      className={`font-display text-[16px] font-bold uppercase leading-none tracking-tight ${
        tone === "dark" ? "text-ink" : "text-white"
      }`}
    >
      Pixara
    </span>
  </span>
);
