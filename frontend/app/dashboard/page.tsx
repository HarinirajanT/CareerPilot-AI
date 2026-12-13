"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import MatchPanel from "@/components/MatchPanel";
import Navbar from "@/components/Navbar";
import ResumePanel from "@/components/ResumePanel";
import TakeOff from "@/components/TakeOff";
import { api, Match, Resume, token } from "@/lib/api";

const STEPS = ["Your resume", "The job", "Your result"];

export default function Dashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, m] = await Promise.all([api<Resume[]>("/resume"), api<Match[]>("/match")]);
      setResumes(r);
      setMatches(m);
      setResumeId((id) => (r.some((x) => x.id === id) ? id : r[0]?.id ?? ""));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (!token.get()) {
      router.replace("/login");
      return;
    }
    setReady(true);
    load();
  }, [router, load]);

  function go(next: number) {
    setStep(next);
    setError("");
    window.scrollTo({ top: 0 });
  }

  async function analyse() {
    setBusy(true);
    setError("");
    try {
      const match = await api<Match>("/match", {
        method: "POST",
        body: JSON.stringify({ resume_id: resumeId, job_description: job }),
      });
      setMatches((all) => [match, ...all]);
      setMatchId(match.id);
      go(3);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  // With nothing picked, the newest result is shown.
  const current = matches.find((m) => m.id === matchId) ?? matches[0];
  const length = job.trim().length;
  const hint = !resumeId ? "Upload a resume first." : length < 50 ? `Add at least ${50 - length} more characters.` : "Ready to match.";
  const open = [true, resumeId !== "", matches.length > 0];

  return (
    <>
      <Navbar app />
      {busy && <TakeOff />}
      <main className="shell max-w-3xl flex-1 space-y-5 pb-12 pt-6">
        <h1 className="text-center text-3xl font-bold text-white">Where are we flying today?</h1>

        <ol className="flex items-center gap-2">
          {STEPS.map((title, i) => (
            <li key={title} className="flex flex-1">
              <button disabled={!open[i]} aria-current={step === i + 1 ? "step" : undefined} onClick={() => go(i + 1)}
                className={`w-full rounded-full px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${
                  step === i + 1 ? "bg-beacon text-night shadow-lg" : "bg-white/15 text-white hover:bg-white/25"
                }`}>
                {i + 1}. {title}
              </button>
            </li>
          ))}
        </ol>

        {step === 1 && (
          <div className="pop space-y-4">
            <ResumePanel resumes={resumes} selected={resumeId} onSelect={setResumeId} onChange={load} />
            {error && <p role="alert" className="alert">{error}</p>}
            <div className="flex justify-end">
              <button className="btn" disabled={!resumeId} onClick={() => go(2)}>Next: add the job</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <section className="card pop space-y-4">
            <h2 className="text-lg font-semibold">Set the destination</h2>
            <textarea aria-label="Job description" className="input h-64" value={job} maxLength={12000}
              onChange={(e) => setJob(e.target.value)} placeholder="Paste the full job description here" />
            {error && <p role="alert" className="alert">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button className="btn-plain" onClick={() => go(1)}>Back</button>
              <span className="text-sm text-slate-500">{hint}</span>
              <button className="btn" onClick={analyse} disabled={busy || !resumeId || length < 50}>
                {busy ? "Analysing..." : "Take off"}
              </button>
            </div>
          </section>
        )}

        {step === 3 && current && (
          <div className="pop space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {matches.length > 1 ? (
                <select aria-label="Earlier results" className="input max-w-sm" value={current.id}
                  onChange={(e) => setMatchId(e.target.value)}>
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.job_title ?? "Job"}, {m.result.match_percentage}%, {new Date(m.created_at).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              ) : <span />}
              <button className="btn" onClick={() => { setJob(""); go(2); }}>Check another job</button>
            </div>
            <MatchPanel key={current.id} match={current} resume={resumes.find((r) => r.id === current.resume_id)}
              onUpdate={(next) => setMatches((all) => all.map((m) => (m.id === next.id ? next : m)))} />
          </div>
        )}
      </main>
    </>
  );
}
