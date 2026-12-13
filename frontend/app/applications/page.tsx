"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Confetti from "@/components/Confetti";
import JobWorkspace from "@/components/JobWorkspace";
import Navbar from "@/components/Navbar";
import PasteJobs from "@/components/PasteJobs";
import SkillDemand from "@/components/SkillDemand";
import { api, Application, ApplicationChanges, Match, Resume, Status, token } from "@/lib/api";
import { day, stats, XP } from "@/lib/game";

const STAGES: { status: Status; title: string; on: string }[] = [
  { status: "saved", title: "To apply", on: "bg-altitude text-white" },
  { status: "applied", title: "Applied", on: "bg-go text-white" },
  { status: "interview", title: "Interview", on: "bg-beacon text-night" },
  { status: "offer", title: "Offer", on: "bg-horizon text-night" },
  { status: "rejected", title: "Rejected", on: "bg-slate-600 text-white" },
];
const GOAL_KEY = "careerpilot-goal";
const EMPTY = { role: "", company: "", link: "", deadline: "" };

function Deadline({ app }: { app: Application }) {
  if (!app.deadline || app.status !== "saved") return null;
  const left = Math.round((Date.parse(app.deadline) - Date.parse(day())) / 86400000);
  const tone = left <= 3 ? "bg-red-100 text-red-800" : left <= 10 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600";
  const text = left < 0 ? "Deadline passed" : left === 0 ? "Due today" : `${left} day${left === 1 ? "" : "s"} left`;
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>{text}</span>;
}

function rowTone(app: Application) {
  if (app.status === "applied") return "border-go bg-green-50";
  if (app.status === "interview") return "border-beacon bg-amber-50";
  if (app.status === "offer") return "border-horizon bg-orange-50";
  if (app.status === "rejected") return "border-slate-300 bg-slate-50";
  const left = app.deadline ? Math.round((Date.parse(app.deadline) - Date.parse(day())) / 86400000) : null;
  if (left !== null && left <= 3) return "border-red-500 bg-red-50";
  if (left !== null && left <= 10) return "border-amber-500 bg-amber-50";
  return "border-altitude bg-slate-50";
}

export default function Applications() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[] | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState("");
  const [goal, setGoal] = useState(3);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [open, setOpen] = useState("");
  const [burst, setBurst] = useState({ id: 0, big: false });
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  const load = useCallback(() => {
    const fail = (e: Error) => setError(e.message);
    api<Application[]>("/applications").then(setApps).catch(fail);
    api<Resume[]>("/resume").then(setResumes).catch(fail);
    api<Match[]>("/match").then(setMatches).catch(fail);
  }, []);

  useEffect(() => {
    if (!token.get()) {
      router.replace("/login");
      return;
    }
    try {
      setGoal(Number(localStorage.getItem(GOAL_KEY)) || 3);
    } catch {
      // Storage can be unavailable; the default goal is fine.
    }
    load();
  }, [router, load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!burst.id) return;
    const timer = setTimeout(() => setBurst({ id: 0, big: false }), 3200);
    return () => clearTimeout(timer);
  }, [burst.id]);

  async function save(action: () => Promise<void>) {
    setError("");
    try {
      await action();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    await save(async () => {
      const created = await api<Application>("/applications", { method: "POST", body: JSON.stringify(form) });
      setApps((all) => [created, ...(all ?? [])]);
      setForm(EMPTY);
      setFilter("all");
      setSearch("");
      setToast(`Added. +${XP.saved} XP`);
    });
    setBusy(false);
  }

  function update(app: Application, changes: ApplicationChanges) {
    return save(async () => {
      const next = await api<Application>(`/applications/${app.id}`, { method: "PATCH", body: JSON.stringify(changes) });
      setApps((all) => (all ?? []).map((a) => (a.id === next.id ? next : a)));
    });
  }

  function move(app: Application, status: Status) {
    if (app.status === status) return;
    // Moving back to "To apply" clears the date so it stops counting toward the streak.
    const applied_on = status === "saved" ? "" : app.applied_on || day();
    const gain = XP[status] - XP[app.status];
    update(app, { status, applied_on }).then((saved) => {
      if (!saved) return;
      if (gain > 0 && status !== "rejected") {
        setBurst({ id: Date.now(), big: status === "offer" });
        setToast(`+${gain} XP`);
      } else if (status === "rejected") {
        setToast("Noted. Every no is one flight closer.");
      }
    });
  }

  function remove(app: Application) {
    if (!confirm(`Delete ${app.role} from your tracker?`)) return;
    save(async () => {
      await api(`/applications/${app.id}`, { method: "DELETE" });
      setApps((all) => (all ?? []).filter((a) => a.id !== app.id));
    });
  }

  function changeGoal(value: number) {
    const next = Math.min(20, Math.max(1, value));
    setGoal(next);
    try {
      localStorage.setItem(GOAL_KEY, String(next));
    } catch {
      // The goal then lasts until the page is left.
    }
  }

  const game = stats(apps ?? []);
  const reached = game.today >= goal;
  const top = Math.max(goal, ...game.week.map((d) => d.count));
  const query = search.trim().toLowerCase();
  const shown = (apps ?? [])
    .filter((a) => (filter === "all" || a.status === filter) && `${a.role} ${a.company}`.toLowerCase().includes(query))
    .sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1));

  return (
    <>
      <Navbar app />
      {burst.id > 0 && <Confetti key={burst.id} pieces={burst.big ? 140 : 50} />}
      {toast && (
        <p role="status" className="pop fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-night px-5 py-2.5 font-semibold text-beacon shadow-xl">
          {toast}
        </p>
      )}
      <main className="shell flex-1 space-y-6 pb-12 pt-10">
        <div className="text-white">
          <h1 className="text-4xl font-bold">Job tracker</h1>
          <p className="mt-1 text-white/80">Every application is a flight. Keep them leaving.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <section className="card">
            <p className="text-sm text-slate-500">Level {game.level}</p>
            <p className="font-display text-3xl font-bold">{game.xp} XP</p>
            <div className="mt-2 h-3 rounded-full bg-night/10">
              <div className="h-3 rounded-full bg-beacon transition-all duration-700" style={{ width: `${game.intoLevel}%` }} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{100 - game.intoLevel} XP to level {game.level + 1}</p>
          </section>

          <section className={`card ${reached ? "ring-4 ring-go" : ""}`}>
            <p className="text-sm text-slate-500">Today&apos;s goal</p>
            <p className="font-display text-3xl font-bold">{game.today} of {goal}</p>
            <p className="text-sm font-semibold">{reached ? "Goal reached. Nice flying." : `${goal - game.today} more to go`}</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <button className="btn-plain" onClick={() => changeGoal(goal - 1)} aria-label="Lower the daily goal">-</button>
              <button className="btn-plain" onClick={() => changeGoal(goal + 1)} aria-label="Raise the daily goal">+</button>
              <span className={`ml-auto font-semibold ${game.streak ? "flame" : "text-slate-500"}`}>
                {game.streak ? `${game.streak} day streak` : "No streak yet"}
              </span>
            </div>
          </section>

          <section className="card">
            <p className="text-sm text-slate-500">Applications, last 7 days</p>
            <div className="mt-2 flex h-24 items-end gap-2">
              {game.week.map((d) => (
                <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end" title={`${d.date}: ${d.count}`}>
                  <span className="text-xs font-semibold">{d.count || ""}</span>
                  <div className="bar-rise w-full rounded-t bg-altitude" style={{ height: `${Math.max(2, (d.count / top) * 70)}%` }} />
                  <span className="text-xs text-slate-500">
                    {new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "narrow" })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <ul className="flex flex-wrap gap-2">
          {game.badges.map((b) => (
            <li key={b.name} title={b.how}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${b.done ? "pop bg-beacon text-night" : "border border-white/30 text-white/70"}`}>
              {b.name}{b.done ? "" : `: ${b.how.toLowerCase()}`}
            </li>
          ))}
        </ul>

        <form onSubmit={add} className="card grid items-end gap-4 md:grid-cols-2">
          <h2 className="text-xl font-bold md:col-span-2">Add a job</h2>
          <label className="text-sm font-semibold">Role
            <input className="input mt-1 text-base font-normal" required maxLength={150} placeholder="Backend Engineer"
              value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">Company
            <input className="input mt-1 text-base font-normal" maxLength={150} placeholder="Company name"
              value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">Job link (optional)
            <input className="input mt-1 text-base font-normal" type="url" maxLength={1000} placeholder="https://"
              value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">Deadline: last date to apply (optional)
            <input className="input mt-1 text-base font-normal" type="date"
              value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </label>
          <button className="btn md:col-span-2" disabled={busy}>Add job</button>
        </form>

        <PasteJobs resumes={resumes} onAdded={(added) => {
          if (added.length === 0) return;
          setApps((all) => [...added, ...(all ?? [])]);
          setFilter("all");
          setSearch("");
          setToast(`${added.length} added. +${added.length * XP.saved} XP`);
        }} />

        {error && <p role="alert" className="alert">{error}</p>}
        <section className="card space-y-4">
          <h2 className="text-xl font-bold">Your applications</h2>
          <input className="input" type="search" placeholder="Search role or company" aria-label="Search applications"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {[{ status: "all" as const, title: "All", on: "bg-night text-white" }, ...STAGES].map((stage) => {
              const total = (apps ?? []).filter((a) => stage.status === "all" || a.status === stage.status).length;
              return (
                <button key={stage.status} aria-pressed={filter === stage.status} onClick={() => setFilter(stage.status)}
                  className={`rounded-full px-4 py-2 font-semibold transition ${
                    filter === stage.status ? `${stage.on} shadow-md` : "border border-night/20 hover:bg-cloud"
                  }`}>
                  {stage.title} {total}
                </button>
              );
            })}
          </div>

          {apps === null && !error && <p className="text-slate-500">Loading your applications...</p>}
          {apps !== null && shown.length === 0 && (
            <p className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center text-slate-500">
              {apps.length === 0 ? "No jobs yet. Add your first one above." : "Nothing matches here. Try another stage."}
            </p>
          )}

          <ul className="space-y-3">
            {shown.map((app) => (
              <li key={app.id} className={`pop rounded-2xl border-l-8 p-4 shadow-sm ${rowTone(app)}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-xl font-bold">{app.role}</p>
                    <p className="break-words text-slate-600">
                      {[app.company || "Company not added", app.details.location].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {app.fit !== null && <span className="rounded-full bg-altitude/10 px-3 py-1 font-semibold">{app.fit}% fit</span>}
                    <Deadline app={app} />
                    {app.details.experience && <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-800">Asks {app.details.experience}</span>}
                    {app.details.follow_up && app.details.follow_up <= day() && app.status !== "rejected" && app.status !== "offer" && (
                      <span className="rounded-full bg-red-100 px-3 py-1 font-semibold text-red-800">Follow up now</span>
                    )}
                    {app.status === "saved" && app.deadline && <span>Deadline {app.deadline}</span>}
                    {app.applied_on && <span className="text-slate-600">Applied on {app.applied_on}</span>}
                  </div>
                </div>

                <p className="mt-3 text-sm font-semibold">Where is it now? Tap to change.</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {STAGES.map((stage) => (
                    <button key={stage.status} aria-pressed={app.status === stage.status}
                      onClick={() => move(app, stage.status)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        app.status === stage.status ? `${stage.on} scale-105 shadow-md` : "border border-night/20 bg-white hover:-translate-y-0.5"
                      }`}>
                      {app.status === stage.status ? "✓ " : ""}{stage.title}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <button className="btn !px-5 !py-2" aria-expanded={open === app.id} onClick={() => setOpen(open === app.id ? "" : app.id)}>
                    {open === app.id ? "Close" : "Resume, cover letter and details"}
                  </button>
                  {app.link && (
                    <a href={app.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-altitude underline">
                      Open job page
                    </a>
                  )}
                </div>

                {open === app.id && (
                  <div className="pop mt-4 space-y-4">
                    <JobWorkspace app={app} resumes={resumes} matches={matches}
                      update={(changes) => update(app, changes)}
                      onResume={(resume) => setResumes((all) => [resume, ...all])}
                      onMatch={(match) => setMatches((all) => [match, ...all.filter((m) => m.id !== match.id)])} />
                    <div className="grid gap-4 md:grid-cols-2">
                    <label className="text-sm font-semibold">Recruiter email
                      <input className="input mt-1 text-base font-normal" type="email" defaultValue={app.details.contact_email} maxLength={200}
                        onBlur={(e) => e.target.value !== (app.details.contact_email ?? "") && update(app, { details: { contact_email: e.target.value } })} />
                    </label>
                    <label className="text-sm font-semibold">Follow up on
                      <input className="input mt-1 text-base font-normal" type="date" defaultValue={app.details.follow_up}
                        onBlur={(e) => e.target.value !== (app.details.follow_up ?? "") && update(app, { details: { follow_up: e.target.value } })} />
                    </label>
                    <label className="text-sm font-semibold">Role
                      <input className="input mt-1 text-base font-normal" defaultValue={app.role} maxLength={150}
                        onBlur={(e) => e.target.value.trim() && e.target.value !== app.role && update(app, { role: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">Company
                      <input className="input mt-1 text-base font-normal" defaultValue={app.company} maxLength={150}
                        onBlur={(e) => e.target.value !== app.company && update(app, { company: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">Deadline: last date to apply
                      <input key={app.deadline} className="input mt-1 text-base font-normal" type="date" defaultValue={app.deadline}
                        onBlur={(e) => e.target.value !== app.deadline && update(app, { deadline: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">Job link
                      <input className="input mt-1 text-base font-normal" type="url" defaultValue={app.link} maxLength={1000}
                        onBlur={(e) => e.target.value !== app.link && update(app, { link: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold md:col-span-2">Notes
                      <textarea className="input mt-1 h-32 text-base font-normal" defaultValue={app.notes} maxLength={4000}
                        placeholder="Recruiter name, referral, interview dates"
                        onBlur={(e) => e.target.value !== app.notes && update(app, { notes: e.target.value })} />
                    </label>
                    <p className="text-sm text-slate-500">Changes save when you click outside a box.</p>
                    <button className="justify-self-end font-semibold text-red-700" onClick={() => remove(app)}>Delete this job</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
        <SkillDemand matches={matches} />
      </main>
    </>
  );
}
