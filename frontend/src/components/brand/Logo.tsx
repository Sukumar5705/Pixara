
import React from "react";

interface LogoProps {
  tone?: "dark" | "light";
  size?: number;
}

export const LogoMark: React.FC<LogoProps> = ({ size = 10 }) => (
  <img
    src="/image.png"
    alt="Pixara"
    width={size}
    height={size}
    className="inline-block shrink-0 object-contain"
  />
);

export const Logo: React.FC<LogoProps> = ({
  tone = "light",
  size = 32,
}) => (
  <span className="inline-flex items-center gap-2">
    <img
      src="/image.png"
      alt="Pixara"
      width={size}
      height={size}
      className="shrink-0 object-contain"
    />

    <span
      className={`font-display text-[16px] font-bold uppercase leading-none tracking-tight ${tone === "light" ? "text-white" : "text-ink"
        }`}
    >
      Pixara
    </span>
  </span>
);
