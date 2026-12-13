"use client";

import Link from "next/link";
import { DragEvent, useState } from "react";
import ScoreRing from "@/components/ScoreRing";
import { api, Resume } from "@/lib/api";

type Props = {
  resumes: Resume[];
  selected: string;
  onSelect: (id: string) => void;
  onChange: () => Promise<void>;
};

export default function ResumePanel({ resumes, selected, onSelect, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const current = resumes.find((r) => r.id === selected);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function upload(file?: File) {
    if (!file || busy) return;
    const form = new FormData();
    form.append("file", file);
    run(async () => {
      const saved = await api<Resume>("/resume/upload", { method: "POST", body: form });
      onSelect(saved.id);
    });
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    upload(event.dataTransfer.files[0]);
  }

  return (
    <section className="card space-y-4">
      <div className="flex items-center gap-3">
        <span className="step">1</span>
        <h2 className="text-lg font-semibold">Check in your resume</h2>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`block cursor-pointer rounded-2xl focus-within:ring-4 focus-within:ring-beacon border-2 border-dashed p-6 text-center transition ${
          dragging ? "border-altitude bg-altitude/10" : "border-slate-300 hover:border-altitude"
        }`}
      >
        <input type="file" accept="application/pdf" className="sr-only" disabled={busy}
          onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <p className="font-medium">{busy ? "Reading your resume..." : "Drop a PDF here or click to choose"}</p>
        <p className="text-sm text-slate-500">Up to 5 MB. Its text is saved and sent to Groq for analysis.</p>
      </label>

      {error && <p role="alert" className="alert">{error}</p>}

      {resumes.length > 0 && (
        <div className="flex gap-2">
          <select aria-label="Choose a resume" className="input" value={selected} onChange={(e) => onSelect(e.target.value)}>
            {resumes.map((r) => <option key={r.id} value={r.id}>{r.original_filename}</option>)}
          </select>
          <button className="btn-plain" disabled={busy || !current}
            onClick={() => {
              if (confirm("Delete this resume and its matches?"))
                run(() => api(`/resume/${selected}`, { method: "DELETE" }));
            }}>
            Delete
          </button>
        </div>
      )}

      {current && (
        <div className="flex flex-col gap-5 rounded-xl bg-slate-50 p-4 sm:flex-row">
          <ScoreRing value={current.analysis.resume_health.score} label="Resume health" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">{current.analysis.resume_health.status}</p>
            <Link href={`/resume?id=${current.id}`} className="font-semibold text-altitude underline">
              Download a clean copy
            </Link>
            <details className="mt-2">
              <summary className="cursor-pointer text-slate-600">
                {current.data.skills.length} skills found. Show skills and tips
              </summary>
            <ul className="list-disc pl-5 text-slate-600">
              {current.analysis.resume_health.suggestions.map((s) => <li key={s}>{s}</li>)}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1">
              {current.data.skills.map((s, i) => (
                <span key={`${s}-${i}`} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5">{s}</span>
              ))}
            </div>
            </details>
          </div>
        </div>
      )}
    </section>
  );
}
