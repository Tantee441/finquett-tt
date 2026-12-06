"use client";
import { useEffect, useState } from "react";

type Props = { to: number; suffix?: string; delay?: number; duration?: number; min?: number };

/** Counts from 0 to `to` with ease-out cubic. Shows the final value with reduced motion or before hydration. */
export function CountUp({ to, suffix = "", delay = 650, duration = 1600, min = 0 }: Props) {
  const [k, setK] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setK(0);
    const t0 = performance.now() + delay;
    let raf = 0;
    const tick = (now: number) => {
      const x = Math.max(0, Math.min(1, (now - t0) / duration));
      setK(x);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay, duration]);

  const eased = 1 - Math.pow(1 - k, 3);
  const value = Math.max(min, Math.round(to * eased));
  return (
    <>
      {value.toLocaleString("en-US")}
      {suffix}
    </>
  );
}
