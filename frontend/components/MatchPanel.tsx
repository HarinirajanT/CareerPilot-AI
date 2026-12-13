"use client";

import Link from "next/link";
import { useState } from "react";
import Bullets from "@/components/Bullets";
import ScoreRing from "@/components/ScoreRing";
import ScoreWhy from "@/components/ScoreWhy";
import { api, DocKind, Match, Resume } from "@/lib/api";
import { loadTicked, saveTicked } from "@/lib/ticked";

const DOCS: [DocKind, string][] = [
  ["tailoring", "Tailor my resume"],
  ["cover_letter", "Cover letter"],
  ["interview", "Interview prep"],
];

function Skills({ label, items, tone }: { label: string; items: string[]; tone: string }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((s) => <span key={s} className={`rounded-full px-3 py-1 text-sm ${tone}`}>{s}</span>)}
      </div>
    </div>
  );
}

function TickList({ label, items, ticked, onToggle, tone }: {
  label: string; items: string[]; ticked: string[]; onToggle: (skill: string) => void; tone: string;
}) {
  if (items.length === 0) return null;
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((s) => (
          <label key={s} className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 text-sm transition ${
            ticked.includes(s) ? "bg-go text-white" : tone
          }`}>
            <input type="checkbox" className="accent-night" checked={ticked.includes(s)} onChange={() => onToggle(s)} />
            {s}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type View = "score" | "skills" | "improve" | "letters";
const VIEWS: [View, string][] = [
  ["score", "Score"],
  ["skills", "Skills"],
  ["improve", "Better bullets"],
  ["letters", "Letters and prep"],
];

type Props = { match: Match; resume?: Resume; inTracker?: boolean; onUpdate: (m: Match) => void };

export default function MatchPanel({ match, resume, inTracker, onUpdate }: Props) {
  const [tracked, setTracked] = useState(false);
  const [view, setView] = useState<View>("score");
  const [tab, setTab] = useState<DocKind>("tailoring");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const { result } = match;
  const text = match.documents[tab];
  const label = DOCS.find(([kind]) => kind === tab)![1];
  const [ticked, setTicked] = useState<string[]>(() => loadTicked(match.id));
  const have = result.matching_skills.length;
  const required = have + result.missing_skills.length;
  const added = result.missing_skills.filter((s) => ticked.includes(s)).length;

  function toggle(skill: string) {
    const next = ticked.includes(skill) ? ticked.filter((s) => s !== skill) : [...ticked, skill];
    setTicked(next);
    saveTicked(match.id, next);
  }

  async function generate() {
    setBusy(true);
    setError("");
    try {
      onUpdate(await api<Match>(`/match/${match.id}/generate/${tab}`, { method: "POST" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function track() {
    setError("");
    try {
      await api("/applications", {
        method: "POST",
        body: JSON.stringify({ role: match.job_title ?? "Job", fit: result.match_percentage, match_id: match.id }),
      });
      setTracked(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // The browser's print window doubles as "Save as PDF", so no PDF library is needed.
  function savePdf() {
    const page = window.open("", "_blank", "width=800,height=900");
    if (!page) {
      setError("Allow pop-ups to save this as a PDF.");
      return;
    }
    page.document.title = `${label} - ${match.job_title ?? "Job"}`;
    const body = page.document.createElement("pre");
    body.textContent = text ?? "";
    body.style.cssText = "white-space:pre-wrap;font:14px/1.6 system-ui,sans-serif;margin:40px";
    page.document.body.appendChild(body);
    page.focus();
    page.print();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy. Select the text and copy it yourself.");
    }
  }

  const gaps = result.missing_skills.length + result.missing_preferred.length;

  // Every view stays mounted and is only hidden, so nothing is lost when switching.
  const show = (name: View) => (view === name ? "pop space-y-4" : "hidden");

  return (
    <section className="card space-y-5">
      <h2 className="text-2xl font-bold">{match.job_title ?? "Job match"}</h2>
      <div className="flex flex-wrap gap-2">
        {VIEWS.map(([key, title]) => (
          <button key={key} aria-pressed={view === key} onClick={() => setView(key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              view === key ? "bg-night text-beacon shadow-md" : "border border-night/20 hover:bg-cloud"
            }`}>
            {title}{key === "skills" && gaps > 0 ? ` (${gaps} missing)` : ""}
          </button>
        ))}
      </div>

      <div className={show("score")}>
        <div className="flex flex-wrap justify-center gap-10">
          <ScoreRing value={result.match_percentage} label="Required skills matched" />
          {result.ats_score !== null && <ScoreRing value={result.ats_score} label="Estimated ATS score" />}
        </div>
        <p className="text-center text-xs text-slate-500">The ATS score is CareerPilot&apos;s own estimate, not an employer&apos;s score.</p>
        {resume && <ScoreWhy result={result} health={resume.analysis.resume_health} />}
      </div>

      <div className={show("skills")}>
        <Skills label="On board" items={result.matching_skills} tone="bg-green-100 text-green-800" />
        {gaps > 0 && (
          <p className="text-sm text-slate-600">
            Already know some of these? Tick them to add them to your resume. Tick only what you can talk about in an interview.
          </p>
        )}
        <TickList label="Still to pack (required)" items={result.missing_skills} ticked={ticked} onToggle={toggle}
          tone="bg-red-100 text-red-800" />
        <TickList label="Nice to pack (preferred)" items={result.missing_preferred} ticked={ticked} onToggle={toggle}
          tone="bg-amber-100 text-amber-800" />
        {added > 0 && (
          <p className="pop text-sm font-semibold text-go">
            With your ticks you cover {Math.round((100 * (have + added)) / required)}% of the required skills.
          </p>
        )}
      </div>

      <div className={show("improve")}>
        <Bullets match={match} onUpdate={onUpdate} />
      </div>

      <div className={show("letters")}>
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
          {DOCS.map(([kind, name]) => (
            <button key={kind} disabled={busy}
              onClick={() => { setTab(kind); setError(""); setCopied(false); }}
              className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${
                tab === kind ? "border-night text-night" : "border-transparent text-slate-500"
              }`}>
              {name}
            </button>
          ))}
        </div>
        {text && <p className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed">{text}</p>}
        <div className="flex flex-wrap gap-2">
          <button className={text ? "btn-plain" : "btn"} onClick={generate} disabled={busy}>
            {busy ? "Writing..." : text ? "Write again" : `Create ${label.toLowerCase()}`}
          </button>
          {text && <button className="btn-plain" onClick={copy}>{copied ? "Copied" : "Copy"}</button>}
          {text && <button className="btn-plain" onClick={savePdf}>Save as PDF</button>}
        </div>
      </div>

      {error && <p role="alert" className="alert">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 border-t border-night/10 pt-4">
        <Link href={`/resume?id=${match.resume_id}&match=${match.id}`} className="btn">
          Create resume for this job
        </Link>
        {inTracker ? null : tracked ? (
          <Link href="/applications" className="btn-plain pop">Added. Open job tracker</Link>
        ) : (
          <button className="btn-plain" onClick={track}>Track this job</button>
        )}
      </div>
    </section>
  );
}
