"use client";

import { useState } from "react";
import EmailDraft from "@/components/EmailDraft";
import MatchPanel from "@/components/MatchPanel";
import { api, Application, ApplicationChanges, Match, Resume } from "@/lib/api";

type Props = {
  app: Application;
  resumes: Resume[];
  matches: Match[];
  update: (changes: ApplicationChanges) => Promise<boolean>;
  onResume: (resume: Resume) => void;
  onMatch: (match: Match) => void;
};

/** Everything needed to apply for one job: resume, description, fit, documents and email. */
export default function JobWorkspace({ app, resumes, matches, update, onResume, onMatch }: Props) {
  const [jd, setJd] = useState(app.details.jd ?? "");
  const [chosen, setChosen] = useState(app.details.resume_id ?? "");
  const [busy, setBusy] = useState<"" | "upload" | "fetch" | "match">("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const resume = resumes.find((r) => r.id === chosen) ?? resumes[0];
  const match = matches.find((m) => m.id === app.match_id);
  const length = jd.trim().length;

  async function run(kind: "upload" | "fetch" | "match", action: () => Promise<void>) {
    setBusy(kind);
    setError("");
    setNote("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  function upload(file?: File) {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    run("upload", async () => {
      const saved = await api<Resume>("/resume/upload", { method: "POST", body: form });
      onResume(saved);
      setChosen(saved.id);
      await update({ details: { resume_id: saved.id } });
    });
  }

  function readLink() {
    run("fetch", async () => {
      const job = await api<{ description: string; location: string; deadline: string; closed: boolean }>(
        "/applications/fetch", { method: "POST", body: JSON.stringify({ url: app.link }) });
      setJd(job.description);
      await update({
        ...(job.deadline && !app.deadline ? { deadline: job.deadline } : {}),
        details: { jd: job.description, ...(job.location ? { location: job.location } : {}) },
      });
      setNote(job.closed
        ? "Heads up: this page says the job is no longer accepting applications."
        : "Description read from the link. Check it before you continue.");
    });
  }

  function checkFit() {
    run("match", async () => {
      const made = await api<Match>("/match", {
        method: "POST",
        body: JSON.stringify({ resume_id: resume!.id, job_description: jd }),
      });
      onMatch(made);
      await update({
        match_id: made.id,
        fit: made.result.match_percentage,
        details: { jd, resume_id: resume!.id },
      });
    });
  }

  return (
    <div className="space-y-4 rounded-2xl bg-white p-4">
      <div>
        <p className="font-semibold">1. Your resume</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {resumes.length > 0 && (
            <select aria-label="Resume for this job" className="input max-w-md" value={resume?.id ?? ""}
              onChange={(e) => { setChosen(e.target.value); update({ details: { resume_id: e.target.value } }); }}>
              {resumes.map((r) => <option key={r.id} value={r.id}>{r.original_filename}</option>)}
            </select>
          )}
          <label className="btn-plain cursor-pointer focus-within:ring-4 focus-within:ring-beacon">
            {busy === "upload" ? "Reading..." : "Upload a resume (PDF)"}
            <input type="file" accept="application/pdf" className="sr-only" disabled={busy !== ""}
              onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
      </div>

      <div>
        <p className="font-semibold">2. The job description</p>
        <button className="btn-plain mt-2" onClick={readLink} disabled={!app.link || busy !== ""}>
          {busy === "fetch" ? "Reading the page..." : "Read it from the job link"}
        </button>
        {!app.link && <span className="ml-2 text-sm text-slate-500">Add a job link below, or paste the description.</span>}
        <textarea aria-label="Job description" className="input mt-2 h-40" value={jd} maxLength={12000}
          placeholder="Paste the job description here"
          onChange={(e) => setJd(e.target.value)}
          onBlur={() => jd !== (app.details.jd ?? "") && update({ details: { jd } })} />
      </div>

      {note && <p role="status" className="rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-900">{note}</p>}
      {error && <p role="alert" className="alert">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" onClick={checkFit} disabled={busy !== "" || !resume || length < 50}>
          {busy === "match" ? "Checking..." : match ? "Check my fit again" : "3. Check my fit"}
        </button>
        <span className="text-sm text-slate-500">
          {!resume ? "Upload a resume first." : length < 50 ? "Add the job description first." : "Then tailor your resume and write a cover letter."}
        </span>
      </div>

      {match && (
        <MatchPanel key={match.id} match={match} inTracker
          resume={resumes.find((r) => r.id === match.resume_id)} onUpdate={onMatch} />
      )}

      <EmailDraft app={app} resume={resume} match={match} />
    </div>
  );
}
