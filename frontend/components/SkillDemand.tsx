import { Match } from "@/lib/api";

/** Which skills the checked jobs ask for most. Worked out in the browser, so it costs nothing. */
export default function SkillDemand({ matches }: { matches: Match[] }) {
  // Checking the same job twice should not count it twice.
  const jobs = new Map<string, Match>();
  const oldestFirst = [...matches].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const m of oldestFirst) {
    const r = m.result;
    const asked = [...r.matching_skills, ...r.missing_skills, ...r.matching_preferred, ...r.missing_preferred];
    jobs.set(`${m.job_title}|${asked.map((s) => s.toLowerCase()).sort().join()}`, m);
  }

  const skills = new Map<string, { name: string; count: number; have: boolean }>();
  for (const { result: r } of jobs.values()) {
    const have = new Set([...r.matching_skills, ...r.matching_preferred].map((s) => s.toLowerCase()));
    const asked = [...r.matching_skills, ...r.missing_skills, ...r.matching_preferred, ...r.missing_preferred];
    for (const name of new Map(asked.map((s) => [s.toLowerCase(), s])).values()) {
      const key = name.toLowerCase();
      const entry = skills.get(key) ?? { name, count: 0, have: false };
      // Later jobs win, so a newer resume updates whether the skill is covered.
      skills.set(key, { ...entry, count: entry.count + 1, have: have.has(key) });
    }
  }

  const top = [...skills.values()]
    .sort((a, b) => b.count - a.count || Number(a.have) - Number(b.have))
    .slice(0, 8);
  if (top.length === 0) return null;

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">Most-asked skills</h2>
      <p className="text-sm text-slate-500">
        Across the {jobs.size} job{jobs.size === 1 ? "" : "s"} you have checked
      </p>
      <ul className="mt-3 space-y-3">
        {top.map((s) => (
          <li key={s.name} className="text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-medium">{s.name}</span>
              <span className={s.have ? "text-go" : "font-semibold text-red-700"}>
                {s.have ? "You have it" : "Learn this"}, {s.count} of {jobs.size}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-night/10">
              <div className={`bar-grow h-2 rounded-full ${s.have ? "bg-go" : "bg-altitude"}`}
                style={{ width: `${(s.count / jobs.size) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
