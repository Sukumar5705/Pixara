import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  loadingText?: string;
  variant?: "primary" | "ink" | "quiet";
}

const variants = {
  primary: "bg-safelight text-white hover:bg-safelight-deep",
  ink: "bg-ink text-white hover:bg-ink-soft",
  quiet: "border border-line bg-white text-ink hover:bg-surface",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className = "", children, isLoading, loadingText, disabled, variant = "primary", ...props },
    ref
  ) => (
    <button
      ref={ref}
      disabled={isLoading || disabled}
      className={`flex h-11 w-full items-center justify-center gap-2 rounded-md px-5 text-[14px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 size={16} className="animate-spin" />
          <span>{loadingText ?? "Loading…"}</span>
        </>
      ) : (
        children
      )}
    </button>
  )
);

Button.displayName = "Button";
