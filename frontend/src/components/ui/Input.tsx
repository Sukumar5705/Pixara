import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, registration, id, icon, type = "text", ...props }, ref) => {
    const inputId = id ?? registration.name;
    const isPassword = type === "password";
    const [showPassword, setShowPassword] = useState(false);

    const currentType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className="flex flex-col">
        <label htmlFor={inputId} className="mb-1.5 block text-[12px] font-medium text-ink">
          {label}
        </label>
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            type={currentType}
            {...registration}
            {...props}
            ref={(e) => {
              registration.ref(e);
              if (typeof ref === "function") {
                ref(e);
              } else if (ref) {
                ref.current = e;
              }
            }}
            className={`h-10 w-full rounded-sm border bg-canvas ${
              icon ? "pl-10" : "pl-3"
            } ${
              isPassword ? "pr-10" : "pr-3"
            } text-[13px] text-ink placeholder:text-ink-muted outline-none transition-colors duration-100 ${
              error
                ? "border-danger ring-1 ring-danger"
                : "border-line hover:border-ink-muted focus:border-primary focus:ring-1 focus:ring-primary"
            }`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary transition-colors hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-[12px] text-danger">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
