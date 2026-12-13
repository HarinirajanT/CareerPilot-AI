// Skills the user ticked as "I know this", kept per match in this browser only.
const key = (matchId: string) => `careerpilot-ticked-${matchId}`;

export function loadTicked(matchId: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key(matchId)) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveTicked(matchId: string, skills: string[]) {
  try {
    localStorage.setItem(key(matchId), JSON.stringify(skills));
  } catch {
    // Storage can be unavailable; the ticks then last until the page is left.
  }
}
