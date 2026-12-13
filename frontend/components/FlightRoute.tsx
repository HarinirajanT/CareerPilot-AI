"use client";

import { useEffect, useRef, useState } from "react";

// The route is one curve. The plane's distance along it is the match score.
const START = { x: 40, y: 170 };
const PEAK = { x: 500, y: -50 };
const END = { x: 960, y: 170 };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function useGlide(target: number) {
  const [value, setValue] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = latest.current;
    const began = performance.now();
    let frame = 0;

    const tick = (time: number) => {
      const progress = reduced ? 1 : Math.min(1, Math.max(0, (time - began) / 1600));
      const eased = 1 - Math.pow(1 - progress, 3);
      latest.current = mix(from, target, eased);
      setValue(latest.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}

export default function FlightRoute({ score, dark = false }: { score: number; dark?: boolean }) {
  const t = useGlide(Math.min(100, Math.max(0, score)) / 100);

  const control = { x: mix(START.x, PEAK.x, t), y: mix(START.y, PEAK.y, t) };
  const next = { x: mix(PEAK.x, END.x, t), y: mix(PEAK.y, END.y, t) };
  const plane = { x: mix(control.x, next.x, t), y: mix(control.y, next.y, t) };
  const angle = (Math.atan2(next.y - control.y, next.x - control.x) * 180) / Math.PI;
  const ink = dark ? "#ffffff" : "#101b3b";

  return (
    <svg viewBox="0 0 1000 210" className="w-full" role="img" aria-label={`${score} percent of the way to the role`}>
      <path d={`M${START.x} ${START.y} Q${PEAK.x} ${PEAK.y} ${END.x} ${END.y}`} fill="none"
        stroke={ink} strokeOpacity="0.35" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
      <path d={`M${START.x} ${START.y} Q${control.x} ${control.y} ${plane.x} ${plane.y}`} fill="none"
        stroke="#ffc857" strokeWidth="5" strokeLinecap="round" />
      <circle cx={START.x} cy={START.y} r="9" fill="#ffc857" />
      <circle cx={END.x} cy={END.y} r="9" fill="none" stroke={ink} strokeWidth="4" />
      <g transform={`translate(${plane.x} ${plane.y}) rotate(${angle})`}>
        <path d="M26 0 L4 -5 L-8 -24 L-15 -24 L-8 -5 L-20 -4 L-26 -12 L-31 -12 L-27 0 L-31 12 L-26 12 L-20 4 L-8 5 L-15 24 L-8 24 L4 5 Z"
          fill={ink} />
      </g>
      <text x={START.x - 10} y="205" fill={ink} fontSize="20">Your resume</text>
      <text x={END.x + 10} y="205" fill={ink} fontSize="20" textAnchor="end">The role</text>
    </svg>
  );
}
