import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  loadingText?: string;
  variant?: "primary" | "ink" | "quiet" | "danger";
  /** md: forms and dialogs. sm: compact toolbar action (caps). */
  size?: "md" | "sm";
  fullWidth?: boolean;
}

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover active:bg-primary-hover",
  ink: "bg-ink text-white hover:bg-ink-soft",
  quiet: "border border-line bg-canvas text-ink hover:bg-gridcell",
  danger: "bg-danger text-white hover:bg-danger/90",
};

const sizes = {
  md: "h-10 px-4 text-[13px] font-semibold",
  sm: "h-8 px-3.5 text-[12px] font-semibold uppercase tracking-wider",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, children, isLoading, loadingText, disabled, variant = "primary", size = "md", fullWidth = true, ...props },
    ref
  ) => (
    <button
      ref={ref}
      disabled={isLoading || disabled}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-sm transition-colors duration-100",
        "disabled:cursor-not-allowed disabled:opacity-50",
        fullWidth && size === "md" ? "w-full" : "",
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 size={15} className="animate-spin" />
          <span>{loadingText ?? "Loading…"}</span>
        </>
      ) : (
        children
      )}
    </button>
  )
);

Button.displayName = "Button";
