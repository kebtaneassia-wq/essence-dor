import type { UIMessage } from "ai";
/** Saved adviser conversation. `title` is derived from the first user message and `updatedAt` records
 *  the last save; both are recomputed on write rather than trusted from storage. */
export type Thread = { id: string; title: string; updatedAt: number; messages: UIMessage[] };
const KEY = "essence-dor-threads";
/** Threads live only in this browser's localStorage, so a server render has none. A corrupt or
 *  hand-edited payload must not break the page — any parse failure yields an empty list. */
export function loadThreads(): Thread[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Thread[]; } catch { return []; }
}
/** Persist the whole list: threads are small and always rewritten together, so there is no per-thread
 *  merge and callers must reload before modifying. */
export function saveThreads(t: Thread[]) { localStorage.setItem(KEY, JSON.stringify(t)); }
/** Prepended, which is what makes the sidebar read most-recent-first without any sorting step. */
export function createThread(): Thread {
  const t: Thread = { id: crypto.randomUUID().slice(0, 8), title: "Nouvelle conversation", updatedAt: Date.now(), messages: [] };
  saveThreads([t, ...loadThreads()]);
  return t;
}
/** Rewrite one thread and move it to the front (again giving most-recent-first order). The title comes
 *  from the first user turn, truncated at 40 chars so long openings do not break the sidebar layout. */
export function updateThread(id: string, messages: UIMessage[]) {
  const all = loadThreads();
  const firstText = messages.find((m) => m.role === "user")?.parts.find((p) => p.type === "text");
  // A thread with no user message yet keeps the French placeholder title.
  const title = firstText && "text" in firstText ? firstText.text.slice(0, 40) : "Nouvelle conversation";
  const others = all.filter((t) => t.id !== id);
  saveThreads([{ id, title, updatedAt: Date.now(), messages }, ...others]);
}
/** Drop one thread; the remaining order is preserved, so recency sorting stays positional. */
export function deleteThread(id: string) { saveThreads(loadThreads().filter((t) => t.id !== id)); }
