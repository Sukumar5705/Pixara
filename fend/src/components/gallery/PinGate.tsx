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
      className="mb-6 border-l-2 border-[#F0845F] bg-white/[0.05] px-4 py-3"
      {...(live ? { role: "alert", "aria-live": "assertive" as const } : {})}
    >
      <p className="flex items-center gap-2 text-[14px] font-semibold text-[#F5A184]">
        <AlertCircle size={15} className="shrink-0" />
        {title}
      </p>
      <p className="mt-1 text-[13.5px] leading-relaxed text-white/60">{body}</p>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-ink text-[#F4F2F0]">
      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <Logo tone="light" size={26} />
        <p className="flex items-center gap-2 text-[13px] text-white/50">
          <LockKeyhole size={14} /> Private gallery
        </p>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-20">
        <div className="w-full max-w-[440px] animate-fade-up">
          <h1 className="font-display text-[40px] font-normal leading-[1.08] sm:text-[48px]">
            Enter your access PIN
          </h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-white/60">
            Your photographer sent a 6-digit PIN with the link. Type it below to open the gallery.
          </p>

          <div className="mt-9">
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
                <div className="mb-7 flex items-center gap-2.5" role="group" aria-label="6-digit PIN input">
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
                        "h-14 min-w-0 flex-1 rounded-md border bg-transparent text-center font-display text-[26px] tnum caret-transparent outline-none transition-colors",
                        "focus:border-[#D8526A] focus:bg-white/[0.06]",
                        digit ? "border-white/60 text-white" : "border-white/20 text-white",
                        isLoading ? "cursor-not-allowed opacity-50" : "",
                      ].join(" ")}
                    />
                  ))}
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={!pinComplete || isLoading}
                  aria-busy={isLoading}
                  className={[
                    "flex h-12 w-full items-center justify-center gap-2 rounded-md text-[15px] font-semibold transition-colors",
                    pinComplete && !isLoading
                      ? "bg-[#F4F2F0] text-ink hover:bg-white"
                      : "cursor-not-allowed bg-white/10 text-white/35",
                  ].join(" ")}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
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
      </main>
    </div>
  );
};

export default PinGate;
