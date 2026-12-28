/**
 * What people want from the authorities, how many, and how far each place is with it; then what to
 * build next. Worked out from the dealings and plans, so it is never out of date.
 *
 *   pnpm run government:list                 Zürich and Vaduz
 *   pnpm run government:list winterthur ...  any places, by their id
 */
import { EFFORT } from "@/lib/config/services/effort";
import { governmentOf } from "@/lib/government/governments";
import { nextFor, wantedIn } from "@/lib/government/demand";

const ids = process.argv.slice(2);
const places = (ids.length ? ids : ["zurich", "vaduz"]).map((id) => {
  const government = governmentOf(id);
  if (!government) throw new Error(`No place called ${id}`);
  return { id, wanted: wantedIn(government), next: nextFor(government) };
});

console.log(`${"".padEnd(40)}did wish  ${places.map((p) => p.id.padEnd(11)).join("")}`);
places[0]!.wanted.forEach(({ demand }, i) =>
  console.log(
    `${demand.id.padEnd(40)}${String(demand.did).padStart(2)}% ${String(demand.wish).padStart(2)}%  ${places.map((p) => p.wanted[i]!.reach.padEnd(11)).join("")}`,
  ),
);
for (const { id, next } of places)
  console.log(
    `\nNext for ${id}: ${next
      .slice(0, 6)
      .map((w) => `${w.demand.id} (${w.reach})`)
      .join(", ")}`,
  );

const questioned = Object.values(EFFORT);
const sum = (when: "now" | "could") =>
  (["trips", "papers", "signatures"] as const)
    .map((k) => `${questioned.reduce((n, e) => n + e[when][k], 0)} ${k}`)
    .join(", ");
console.log(
  `\nWhat ${questioned.length} dealings take from a person: ${sum("now")}; could be ${sum("could")}`,
);
