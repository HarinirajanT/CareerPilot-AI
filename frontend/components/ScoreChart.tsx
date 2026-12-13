import { Match } from "@/lib/api";

const W = 260, H = 120, LEFT = 30, PAD = 10;

/** One series, oldest match first. The flight log above it is the table view. */
export default function ScoreChart({ matches }: { matches: Match[] }) {
  if (matches.length === 0) return null;
  const list = [...matches].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-12);
  const x = (i: number) => (list.length === 1 ? (LEFT + W) / 2 : LEFT + (i * (W - LEFT - PAD)) / (list.length - 1));
  const y = (value: number) => PAD + ((100 - value) * (H - 2 * PAD)) / 100;
  const last = list[list.length - 1].result.match_percentage;

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">Your progress</h2>
      <p className="text-sm text-slate-500">Match score, latest {last}%</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img"
        aria-label={`Match scores, oldest to newest: ${list.map((m) => `${m.result.match_percentage}%`).join(", ")}`}>
        {[0, 50, 100].map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W} y1={y(tick)} y2={y(tick)} className="stroke-night/10" />
            <text x={LEFT - 6} y={y(tick) + 3} textAnchor="end" className="fill-slate-500 text-[10px]">{tick}</text>
          </g>
        ))}
        <polyline pathLength={1} className="line-draw fill-none stroke-altitude" strokeWidth={2} strokeLinejoin="round"
          points={list.map((m, i) => `${x(i)},${y(m.result.match_percentage)}`).join(" ")} />
        {list.map((m, i) => (
          <g key={m.id}>
            <circle cx={x(i)} cy={y(m.result.match_percentage)} r={4} className="fill-altitude stroke-white" strokeWidth={2} />
            <circle cx={x(i)} cy={y(m.result.match_percentage)} r={10} className="fill-transparent">
              <title>{`${m.job_title ?? "Job"}: ${m.result.match_percentage}% on ${new Date(m.created_at).toLocaleDateString()}`}</title>
            </circle>
          </g>
        ))}
      </svg>
    </section>
  );
}
