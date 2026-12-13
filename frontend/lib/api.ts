const API = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";
const KEY = "careerpilot-token";

export type Resume = {
  id: string;
  original_filename: string;
  data: {
    name: string | null;
    email?: string | null;
    phone?: string | null;
    summary?: string | null;
    skills: string[];
    experience?: unknown[];
    education?: unknown[];
    projects?: unknown[];
    certifications?: unknown[];
  };
  analysis: {
    contact?: { linkedin?: string | null; github?: string | null };
    resume_health: { score: number; status: string; suggestions: string[] };
  };
};

export type DocKind = "cover_letter" | "tailoring" | "interview";

export type Match = {
  id: string;
  resume_id: string;
  job_title: string | null;
  result: {
    match_percentage: number;
    ats_score: number | null;
    matching_skills: string[];
    missing_skills: string[];
    matching_preferred: string[];
    missing_preferred: string[];
  };
  // "bullets" holds JSON: the rewritten resume lines.
  documents: Partial<Record<DocKind | "bullets", string>>;
  created_at: string;
};

export type Status = "saved" | "applied" | "interview" | "offer" | "rejected";

export type Application = {
  id: string;
  role: string;
  company: string;
  link: string;
  status: Status;
  deadline: string;
  applied_on: string;
  notes: string;
  fit: number | null;
  match_id: string | null;
  details: Details;
};

export type Details = {
  jd?: string;
  location?: string;
  contact_email?: string;
  experience?: string;
  follow_up?: string;
  resume_id?: string;
};

export type ApplicationChanges = Partial<Omit<Application, "details">> & { details?: Details };

export type Bullet = { original: string; improved: string; why: string };

export function bulletsOf(match: Match): Bullet[] {
  try {
    return JSON.parse(match.documents.bullets ?? "{}").items ?? [];
  } catch {
    return [];
  }
}

// The token lives in localStorage: simple, but readable by any script on the page.
export const token = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(KEY)),
  set: (value: string) => localStorage.setItem(KEY, value),
  clear: () => localStorage.removeItem(KEY),
};

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const saved = token.get();
  if (saved) headers.set("Authorization", `Bearer ${saved}`);
  if (typeof options.body === "string") headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. If it was idle, wait a minute and try again.");
  }

  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && saved) {
      token.clear();
      window.location.reload();
    }
    const detail = body?.detail;
    throw new Error(
      typeof detail === "string" ? detail : detail?.[0]?.msg ?? "Something went wrong.",
    );
  }
  return body as T;
}
