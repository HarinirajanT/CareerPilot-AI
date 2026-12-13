"use client";

import { useState } from "react";
import FlightRoute from "@/components/FlightRoute";

// Made-up examples so visitors can see what a result looks like.
const EXAMPLES = [
  { role: "Backend developer", score: 75, have: ["Python", "FastAPI", "SQL"], missing: ["Docker"] },
  { role: "Frontend developer", score: 50, have: ["React", "CSS"], missing: ["TypeScript", "Testing"] },
  { role: "Data analyst", score: 25, have: ["SQL"], missing: ["Excel", "Power BI", "Statistics"] },
];

export default function HeroFlight() {
  const [index, setIndex] = useState(0);
  const example = EXAMPLES[index];

  return (
    <div className="shell">
      <FlightRoute score={example.score} dark />

      <div className="relative z-[1] mx-auto -mb-24 mt-4 max-w-3xl rounded-3xl glass float text-left text-night shadow-2xl shadow-night/30">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <p className="text-sm text-night/60">Try an example</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((item, i) => (
              <button key={item.role} onClick={() => setIndex(i)} aria-pressed={i === index}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  i === index ? "bg-night text-white" : "bg-cloud hover:bg-night/10"
                }`}>
                {item.role}
              </button>
            ))}
          </div>
        </div>
        <div className="perforation mx-6 my-4" />
        <div className="grid gap-4 px-6 pb-6 sm:grid-cols-[auto_1fr_1fr] sm:gap-8">
          <div>
            <p className="font-display text-6xl font-bold leading-none">{example.score}%</p>
            <p className="mt-1 text-sm text-night/60">of the way there</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-go">On board</p>
            <p>{example.have.join(", ")}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-red-700">Still to pack</p>
            <p>{example.missing.join(", ")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
