"use client";

import { useState } from "react";
import { api, bulletsOf, Match } from "@/lib/api";
import { loadTicked, saveTicked } from "@/lib/ticked";

/** Rewritten resume lines the user accepts one by one. Accepted ones appear in the resume for this job. */
export default function Bullets({ match, onUpdate }: { match: Match; onUpdate: (m: Match) => void }) {
  const [accepted, setAccepted] = useState<string[]>(() => loadTicked(`bullets-${match.id}`));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = bulletsOf(match);
  const made = match.documents.bullets !== undefined;

  async function suggest() {
    setBusy(true);
    setError("");
    try {
      onUpdate(await api<Match>(`/match/${match.id}/bullets`, { method: "POST" }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // The improved text is what gets remembered, so a newer suggestion starts unaccepted.
  function toggle(text: string) {
    const next = accepted.includes(text) ? accepted.filter((t) => t !== text) : [...accepted, text];
    setAccepted(next);
    saveTicked(`bullets-${match.id}`, next);
  }

  return (
    <div className="space-y-3 rounded-xl border border-night/10 p-4">
      <div>
        <p className="font-semibold">Stronger bullet points for this job</p>
        <p className="text-sm text-slate-600">
          Accept the ones that are true. They replace your original lines in the resume you create below.
        </p>
      </div>
      {items.map((item) => {
        const on = accepted.includes(item.improved);
        return (
          <div key={item.original} className={`pop rounded-xl p-3 text-sm transition ${on ? "bg-green-50 ring-2 ring-go" : "bg-slate-50"}`}>
            <p className="text-slate-500">Now: {item.original}</p>
            <p className="mt-1 font-medium">Better: {item.improved}</p>
            {item.why && <p className="mt-1 text-slate-500">{item.why}</p>}
            <button className={`mt-2 ${on ? "btn-plain" : "btn !px-4 !py-1.5"}`} onClick={() => toggle(item.improved)}>
              {on ? "✓ Accepted. Undo" : "Accept"}
            </button>
          </div>
        );
      })}
      {made && items.length === 0 && <p className="text-sm">No safe improvements were found. Your lines can stay as they are.</p>}
      {error && <p role="alert" className="alert">{error}</p>}
      <button className={made ? "btn-plain" : "btn"} onClick={suggest} disabled={busy}>
        {busy ? "Rewriting..." : made ? "Suggest again" : "Improve my bullet points"}
      </button>
    </div>
  );
}
