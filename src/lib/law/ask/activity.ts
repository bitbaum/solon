/**
 * What the research step shows a reader while it works. The server names a
 * tool or sends the raw words it searched with; people only ever see a plain
 * sentence in their language. No tool name, table name or JSON reaches the page.
 */

/** Every tool the research step can call, each with a sentence under `Law.ask.activity.tools`. */
export const ACTIVITY_TOOLS = [
  "law_authorities",
  "law_search",
  "law_find_acts",
  "law_read_act",
  "law_read_provision",
  "law_changes",
  "web_search",
  "web_read",
] as const;

export type ActivityTool = (typeof ACTIVITY_TOOLS)[number];

export const isActivityTool = (name: string): name is ActivityTool =>
  (ACTIVITY_TOOLS as readonly string[]).includes(name);

/** The words of a search as a reader would say them: `["Urlaub","Bezahlt"]` becomes "Urlaub, bezahlt". */
export function searchWords(detail: string): string {
  const words: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") words.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
  };
  const raw = detail.trim();
  if (/^[[{"]/.test(raw)) {
    try {
      walk(JSON.parse(raw));
    } catch {
      return "";
    }
  } else if (raw) words.push(raw);
  const seen = new Set<string>();
  return words
    .map((w) => w.trim().toLowerCase().replace(/\s+/g, " "))
    .filter((w) => w && !seen.has(w) && !!seen.add(w))
    .join(", ")
    .slice(0, 120);
}
