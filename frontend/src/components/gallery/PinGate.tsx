import React, { useRef, useState, useCallback, useEffect } from "react";
import { LockKeyhole, AlertCircle, Loader2 } from "lucide-react";
import { Logo } from "../brand/Logo";

const PIN_LENGTH = 6;

interface PinGateProps {
  /** Error from the API — null when clean */
  apiError: string | null;
  /** Whether the verify mutation is in flight */
  isLoading: boolean;
  /** Called with the full 6-digit PIN string when the customer submits */
  onSubmit: (pin: string) => void;
}

/**
 * Premium customer-facing PIN entry screen for private photography galleries.
 * - 6 segmented digit inputs
 * - Auto-advance on keystroke, backspace to previous cell
 * - Full paste support
 * - Submit on Enter or button click
 * - Accessible: labels, focus management, aria-live error
 */
const PinGate: React.FC<PinGateProps> = ({ apiError, isLoading, onSubmit }) => {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Clear digits when a server-side error appears so the customer can re-enter
  useEffect(() => {
    if (apiError) {
      setDigits(Array(PIN_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    }
  }, [apiError]);

  const pin = digits.join("");
  const pinComplete = pin.length === PIN_LENGTH;

  const handleSubmit = useCallback(() => {
    if (pinComplete && !isLoading) {
      onSubmit(pin);
    }
  }, [pin, pinComplete, isLoading, onSubmit]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
      return;
    }
    if (e.key === "ArrowRight" && index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      return;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const raw = e.target.value.replace(/\D/g, ""); // numeric only
    if (!raw) return;

    // Support pasting a full PIN into any cell
    if (raw.length > 1) {
      const chars = raw.slice(0, PIN_LENGTH).split("");
      const next = [...digits];
      chars.forEach((ch, i) => {
        if (index + i < PIN_LENGTH) next[index + i] = ch;
      });
      setDigits(next);
      const nextFocus = Math.min(index + chars.length, PIN_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = raw;
    setDigits(next);
    if (index < PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Determine error type for message copy
  const isNotFound = apiError?.toLowerCase().includes("not found") ||
    apiError?.toLowerCase().includes("inactive");
  const isWrongPin = apiError?.toLowerCase().includes("incorrect") ||
    apiError?.toLowerCase().includes("pin");

  const errorBox = (title: string, body: string, live = true) => (
    <div
      className="mb-5 border border-danger/30 bg-danger-soft p-3"
      {...(live ? { role: "alert", "aria-live": "assertive" as const } : {})}
    >
      <p className="flex items-center gap-2 text-[13px] font-semibold text-danger">
        <AlertCircle size={14} className="shrink-0" />
        {title}
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">{body}</p>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="flex h-14 items-center justify-between border-b border-line bg-canvas px-4 sm:px-8">
        <Logo />
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase text-ink-muted">
          <LockKeyhole size={13} /> Private gallery
        </p>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px] border border-line bg-canvas">
          <div className="border-b border-line bg-surface px-5 py-2.5">
            <span className="label">Access required</span>
          </div>

          <div className="p-5 sm:p-6">
            <h1 className="font-display text-[24px] font-bold leading-tight tracking-tight">Enter your access PIN</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
              Your photographer sent a 6-digit PIN with the gallery link. Type it below to open the gallery.
            </p>

            <div className="mt-6">
              {isNotFound &&
                errorBox(
                  "Gallery unavailable",
                  "This link is invalid or the photographer has turned the gallery off. Ask them for a new link.",
                  false
                )}
              {isWrongPin && errorBox("Incorrect PIN", "Check the PIN that came with your link and try again.")}
              {apiError && !isNotFound && !isWrongPin &&
                errorBox("Something went wrong", "We couldn't reach the server. Check your connection and try again.")}

              {!isNotFound && (
                <>
                  <div className="mb-5 flex items-center gap-2" role="group" aria-label="6-digit PIN input">
                    {digits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => { inputRefs.current[i] = el; }}
                        id={`pin-digit-${i}`}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        value={digit}
                        aria-label={`PIN digit ${i + 1}`}
                        autoComplete="off"
                        autoFocus={i === 0}
                        disabled={isLoading}
                        onChange={(e) => handleChange(e, i)}
                        onKeyDown={(e) => handleKeyDown(e, i)}
                        className={[
                          "h-12 min-w-0 flex-1 rounded-sm border bg-canvas text-center font-mono text-[20px] font-medium tabular-nums caret-transparent outline-none transition-colors",
                          "focus:border-primary focus:ring-1 focus:ring-primary",
                          digit ? "border-ink" : "border-line",
                          isLoading ? "cursor-not-allowed opacity-50" : "",
                        ].join(" ")}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={!pinComplete || isLoading}
                    aria-busy={isLoading}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-primary text-[13px] font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-gridcell disabled:text-ink-muted"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Verifying…</span>
                      </>
                    ) : (
                      <span>Unlock gallery</span>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PinGate;
