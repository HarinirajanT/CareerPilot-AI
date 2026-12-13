// Points, streaks and badges, worked out from the tracked applications.
import { Application, Status } from "@/lib/api";

export const XP: Record<Status, number> = { saved: 5, applied: 20, rejected: 20, interview: 60, offer: 200 };

/** A date as YYYY-MM-DD in the viewer's own time zone. */
export function day(daysAgo = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function stats(apps: Application[]) {
  const xp = apps.reduce((sum, a) => sum + XP[a.status], 0);
  const sent = new Set(apps.map((a) => a.applied_on).filter(Boolean));
  // A streak stays alive until a whole day passes with nothing sent.
  let back = sent.has(day(0)) ? 0 : 1;
  let streak = 0;
  while (sent.has(day(back))) {
    streak++;
    back++;
  }
  const week = [6, 5, 4, 3, 2, 1, 0].map((ago) => ({
    date: day(ago),
    count: apps.filter((a) => a.applied_on === day(ago)).length,
  }));
  const applied = apps.filter((a) => a.status !== "saved").length;
  const badges = [
    { name: "First flight", how: "Send 1 application", done: applied >= 1 },
    { name: "Frequent flyer", how: "Send 10 applications", done: applied >= 10 },
    { name: "Three day streak", how: "Apply 3 days in a row", done: streak >= 3 },
    { name: "Interview lounge", how: "Reach an interview", done: apps.some((a) => a.status === "interview" || a.status === "offer") },
    { name: "Landed", how: "Get an offer", done: apps.some((a) => a.status === "offer") },
  ];
  return { xp, level: Math.floor(xp / 100) + 1, intoLevel: xp % 100, streak, week, today: week[6].count, badges };
}
