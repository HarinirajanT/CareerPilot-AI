"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { api, bulletsOf, Match, Resume, token } from "@/lib/api";
import { loadTicked } from "@/lib/ticked";

// Extracted entries may be plain strings or objects with varying fields.
function lines(value: unknown): string[] {
  if (value === null || value === undefined || value === "") return [];
  if (Array.isArray(value)) return value.flatMap(lines);
  if (typeof value === "object") return Object.values(value).flatMap(lines);
  return [String(value)];
}

function Section({ title, items, swap }: { title: string; items?: unknown[]; swap?: Map<string, string> }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="mt-5">
      <h2 className="border-b border-night/20 pb-1 text-lg font-bold">{title}</h2>
      {items.map((item, i) => {
        const [first, ...rest] = lines(item).map((line) => swap?.get(line) ?? line);
        return (
          <div key={i} className="mt-2 break-inside-avoid">
            <p className="font-semibold">{first}</p>
            {rest.map((line, j) => <p key={j}>{line}</p>)}
          </div>
        );
      })}
    </section>
  );
}

export default function ResumeDownload() {
  const router = useRouter();
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState("");
  const [wanted, setWanted] = useState<string[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const [swap, setSwap] = useState(new Map<string, string>());

  useEffect(() => {
    if (!token.get()) {
      router.replace("/login");
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const matchId = params.get("match");
    if (matchId) {
      setTicked(loadTicked(matchId));
      api<Match[]>("/match")
        .then((all) => {
          const match = all.find((m) => m.id === matchId);
          if (!match) return;
          setWanted([...match.result.matching_skills, ...match.result.matching_preferred]);
          const accepted = new Set(loadTicked(`bullets-${matchId}`));
          setSwap(new Map(bulletsOf(match).filter((b) => accepted.has(b.improved)).map((b) => [b.original, b.improved])));
        })
        .catch((e: Error) => setError(e.message));
    }
    api<Resume[]>("/resume")
      .then((all) => {
        const found = all.find((r) => r.id === id);
        if (found) setResume(found);
        else setError("Resume not found. Go back to the dashboard and choose one.");
      })
      .catch((e: Error) => setError(e.message));
  }, [router]);

  const data = resume?.data;
  // Skills the job asks for go first, then the ticked ones, then everything else.
  const asked = new Set(wanted.map((s) => s.toLowerCase()));
  const own = data?.skills ?? [];
  const owned = new Set(own.map((s) => s.toLowerCase()));
  const skills = [
    ...own.filter((s) => asked.has(s.toLowerCase())),
    ...ticked.filter((s) => !owned.has(s.toLowerCase())),
    ...own.filter((s) => !asked.has(s.toLowerCase())),
  ];
  const contact = data
    ? [data.email, data.phone, resume?.analysis.contact?.linkedin, resume?.analysis.contact?.github].filter(Boolean)
    : [];

  return (
    <>
      <div className="print:hidden"><Navbar app /></div>
      <main className="shell max-w-3xl flex-1 py-8 print:p-0">
        {error && <p role="alert" className="alert">{error}</p>}
        {data && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <p className="text-sm text-white/80">
                Built from what was read from your PDF. Check it, click any text to fix it, then save.
              </p>
              <button className="btn" onClick={() => window.print()}>Download as PDF</button>
            </div>
            <article contentEditable suppressContentEditableWarning
              className="rounded-2xl bg-white p-10 text-[15px] text-black shadow-xl print:rounded-none print:p-0 print:shadow-none">
              <h1 className="text-3xl font-bold">{data.name ?? "Your name"}</h1>
              <p className="mt-1">{contact.join("  |  ")}</p>
              {data.summary && <p className="mt-4">{data.summary}</p>}
              {skills.length > 0 && (
                <section className="mt-5">
                  <h2 className="border-b border-night/20 pb-1 text-lg font-bold">Skills</h2>
                  <p className="mt-2">{skills.join(", ")}</p>
                </section>
              )}
              <Section title="Experience" items={data.experience} swap={swap} />
              <Section title="Projects" items={data.projects} swap={swap} />
              <Section title="Education" items={data.education} />
              <Section title="Certifications" items={data.certifications} />
            </article>
            <p className="mt-3 w-fit rounded-2xl bg-night/75 px-4 py-1.5 text-sm text-white print:hidden">
              In the print window choose "Save as PDF". Your edits are not saved in the app.
            </p>
          </>
        )}
      </main>
    </>
  );
}
