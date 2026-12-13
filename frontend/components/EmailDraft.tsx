"use client";

import { useState } from "react";
import { Application, Match, Resume } from "@/lib/api";

/** An application email built from a template, so it costs no AI tokens. */
function draft(app: Application, resume?: Resume, match?: Match) {
  const data = resume?.data;
  const skills = match?.result.matching_skills.slice(0, 5) ?? [];
  const contact = [data?.phone, data?.email, resume?.analysis.contact?.linkedin, resume?.analysis.contact?.github]
    .filter(Boolean)
    .join("\n");
  return {
    subject: `Application for ${app.role}${data?.name ? ` - ${data.name}` : ""}`,
    body: [
      "Dear Hiring Team,",
      `I am writing to apply for the ${app.role} position${app.company ? ` at ${app.company}` : ""}.`,
      skills.length ? `My experience includes ${skills.join(", ")}, which the role asks for.` : "",
      "Please find my resume attached. I would welcome the chance to discuss how I can contribute.",
      `Regards,\n${data?.name ?? ""}\n${contact}`.trim(),
    ].filter(Boolean).join("\n\n"),
  };
}

export default function EmailDraft({ app, resume, match }: { app: Application; resume?: Resume; match?: Match }) {
  const [to, setTo] = useState(app.details.contact_email ?? "");
  const [mail, setMail] = useState<{ subject: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!mail) {
    return <button className="btn-plain" onClick={() => setMail(draft(app, resume, match))}>Draft application email</button>;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${to}\nSubject: ${mail!.subject}\n\n${mail!.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; the text is on screen to select.
    }
  }

  const link = `mailto:${encodeURIComponent(to).replace(/%40/g, "@")}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;

  return (
    <div className="pop space-y-2 rounded-xl bg-slate-50 p-4">
      <p className="font-semibold">Application email</p>
      <input className="input" type="email" placeholder="To: recruiter's email" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} />
      <input className="input" aria-label="Subject" value={mail.subject} onChange={(e) => setMail({ ...mail, subject: e.target.value })} />
      <textarea className="input h-56" aria-label="Email body" value={mail.body} onChange={(e) => setMail({ ...mail, body: e.target.value })} />
      <div className="flex flex-wrap gap-2">
        <a className="btn" href={link}>Open in mail app</a>
        <button className="btn-plain" onClick={copy}>{copied ? "Copied" : "Copy email"}</button>
      </div>
      <p className="text-sm text-slate-500">Attach your resume PDF before you send it.</p>
    </div>
  );
}
