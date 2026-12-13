import { Match, Resume } from "@/lib/api";

// Mirrors backend/app/analyzers/ats.py. Change both together.
export default function ScoreWhy({ result, health }: { result: Match["result"]; health: Resume["analysis"]["resume_health"] }) {
  if (result.ats_score === null) return null;
  const count = (a: string[], b: string[]) => a.length + b.length;
  const required = count(result.matching_skills, result.missing_skills);
  const preferred = count(result.matching_preferred, result.missing_preferred);
  const share = (have: string[], total: number) => (total ? have.length / total : 0);

  const parts = [
    { name: "Required skills", got: share(result.matching_skills, required), max: preferred ? 60 : 75 },
    ...(preferred ? [{ name: "Preferred skills", got: share(result.matching_preferred, preferred), max: 15 }] : []),
    { name: "Resume health", got: health.score / 100, max: 25 },
  ];

  const fixes = [
    ...result.missing_skills.map((s) => ({ text: `Show ${s} in your resume, if you know it`, points: (preferred ? 60 : 75) / required })),
    ...result.missing_preferred.map((s) => ({ text: `Show ${s} in your resume, if you know it`, points: 15 / preferred })),
  ].sort((a, b) => b.points - a.points).slice(0, 5);

  return (
    <details className="rounded-xl bg-slate-50 p-4">
      <summary className="cursor-pointer font-semibold">Why this ATS score?</summary>
      <div className="mt-3 space-y-3 text-sm">
        {parts.map((part) => (
          <div key={part.name}>
            <div className="flex justify-between">
              <span>{part.name}</span>
              <span className="font-semibold">{Math.round(part.got * part.max)} of {part.max}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-night/10">
              <div className="bar-grow h-2 rounded-full bg-altitude" style={{ width: `${part.got * 100}%` }} />
            </div>
          </div>
        ))}
        {fixes.length > 0 && (
          <div>
            <p className="font-semibold">What would raise it most</p>
            <ul className="mt-1 space-y-1">
              {fixes.map((fix) => (
                <li key={fix.text} className="flex justify-between gap-3">
                  <span>{fix.text}</span>
                  <span className="shrink-0 font-semibold text-go">+{Math.round(fix.points)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {health.suggestions.length > 0 && (
          <div>
            <p className="font-semibold">Resume health fixes</p>
            <ul className="mt-1 list-disc pl-5">{health.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        )}
      </div>
    </details>
  );
}
