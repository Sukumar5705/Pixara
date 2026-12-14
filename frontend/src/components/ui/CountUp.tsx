import { useEffect, useRef, useState } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts from 0 to `value` once, easing out. Respects reduced motion. */
export const CountUp = ({ value, duration = 900 }: { value: number; duration?: number }) => {
  const [n, setN] = useState(() => (reduced() ? value : 0));
  const played = useRef(false);
  useEffect(() => {
    if (played.current || value === 0 || reduced()) return;
    played.current = true;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  const shown = value === 0 || reduced() || n > value ? value : n;
  return <>{shown.toLocaleString("en-US")}</>;
};
