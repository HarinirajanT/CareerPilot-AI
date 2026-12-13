"use client";

import { useState } from "react";
import { api, Application, Resume } from "@/lib/api";

type Found = Pick<Application, "role" | "company" | "link" | "deadline" | "fit" | "details">;

/** Paste forwarded job messages, review what was found, then add the ones you want. */
export default function PasteJobs({ resumes, onAdded }: { resumes: Resume[]; onAdded: (apps: Application[]) => void }) {
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [skipped, setSkipped] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resumeId = chosen || resumes[0]?.id || "";

  async function analyze() {
    setBusy(true);
    setError("");
    try {
      const { jobs } = await api<{ jobs: Found[] }>("/applications/analyze", {
        method: "POST",
        body: JSON.stringify({ text, resume_id: resumeId }),
      });
      setFound([...jobs].sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1)));
      setSkipped([]);
      if (jobs.length === 0) setError("No jobs found in that text.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function add() {
    setBusy(true);
    setError("");
    const added: Application[] = [];
    let done = 0;
    try {
      for (; done < found.length; done++) {
        if (skipped.includes(done)) continue;
        const job = found[done];
        added.push(await api<Application>("/applications", {
          method: "POST",
          body: JSON.stringify({ ...job, details: { ...job.details, resume_id: resumeId } }),
        }));
      }
      setFound([]);
      setText("");
    } catch (e) {
      // Keep only what has not been added, so trying again cannot add a job twice.
      setFound(found.slice(done));
      setSkipped(skipped.filter((i) => i >= done).map((i) => i - done));
      setError((e as Error).message);
    } finally {
      onAdded(added);
      setBusy(false);
    }
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-bold">Paste job messages</h2>
      <p className="text-sm text-slate-500">One or many at once, such as forwarded WhatsApp posts. Uses one AI action.</p>
      <textarea aria-label="Job messages" className="input h-32" value={text} maxLength={12000}
        placeholder="Paste the messages here" onChange={(e) => setText(e.target.value)} />
      <div className="flex flex-wrap items-center gap-3">
        {resumes.length > 0 && (
          <label className="flex items-center gap-2 text-sm font-semibold">Compare with
            <select className="input max-w-xs font-normal" value={resumeId} onChange={(e) => setChosen(e.target.value)}>
              {resumes.map((r) => <option key={r.id} value={r.id}>{r.original_filename}</option>)}
            </select>
          </label>
        )}
        <button className="btn" onClick={analyze} disabled={busy || text.trim().length < 30}>
          {busy ? "Working..." : "Find jobs"}
        </button>
      </div>
      {error && <p role="alert" className="alert">{error}</p>}
      {found.length > 0 && (
        <div className="space-y-2">
          {found.map((job, i) => (
            <label key={i} className="pop flex cursor-pointer items-start gap-3 rounded-xl border border-night/10 bg-slate-50 p-3">
              <input type="checkbox" className="mt-1.5 h-4 w-4 accent-night" checked={!skipped.includes(i)}
                onChange={() => setSkipped(skipped.includes(i) ? skipped.filter((n) => n !== i) : [...skipped, i])} />
              <span className="min-w-0 flex-1">
                <span className="block break-words font-semibold">{job.role}</span>
                <span className="block text-sm text-slate-600">
                  {[job.company || "Company not stated", job.details.location, job.deadline && `Deadline ${job.deadline}`]
                    .filter(Boolean).join(", ")}
                </span>
                {job.details.experience && (
                  <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    Asks {job.details.experience}
                  </span>
                )}
              </span>
              {job.fit !== null && <span className="font-display text-xl font-bold">{job.fit}%</span>}
            </label>
          ))}
          <button className="btn" onClick={add} disabled={busy || skipped.length === found.length}>
            Add {found.length - skipped.length} to my list
          </button>
        </div>
      )}
    </section>
  );
}
