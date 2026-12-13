"use client";

import { useEffect, useState } from "react";

// Counts up from 0 to the value once it appears.
function useCountUp(target: number) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return;
    }
    const began = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const progress = Math.min(1, Math.max(0, (time - began) / 900));
      setShown(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

// A cockpit-style dial: the needle sweeps from 0 (left) to 100 (right).
export default function ScoreRing({ value, label }: { value: number; label: string }) {
  const colour = value >= 75 ? "#1f8a68" : value >= 50 ? "#d98e04" : "#c2413b";

  const shown = useCountUp(value);

  return (
    <div className="flex w-36 flex-col items-center">
      <svg viewBox="0 0 120 70" className="w-full" aria-hidden="true">
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="#101b3b" strokeOpacity="0.1" strokeWidth="10" />
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke={colour} strokeWidth="10"
          pathLength="100" strokeDasharray={`${shown} 100`} />
        <line x1="60" y1="62" x2="24" y2="62" stroke="#101b3b" strokeWidth="3" strokeLinecap="round"
          style={{ transform: `rotate(${shown * 1.8}deg)`, transformOrigin: "60px 62px" }} />
        <circle cx="60" cy="62" r="5" fill="#101b3b" />
      </svg>
      <p className="font-display text-3xl font-bold">{shown}</p>
      <p className="text-center text-sm text-night/60">{label}</p>
    </div>
  );
}
