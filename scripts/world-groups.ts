/**
 * The World Bank's grouping of economies, by region and by income level, as
 * the statistics pages compare a place with its peers ("the median of Europe
 * & Central Asia"). Read from the World Bank's country API and stored with
 * the day it was read; run again when the Bank revises its groups (each 1 July).
 *
 *   pnpm exec tsx scripts/world-groups.ts
 */
import { writeFileSync } from "node:fs";

const URL_ = "https://api.worldbank.org/v2/country?format=json&per_page=400";

interface Row {
  iso2Code: string;
  region: { id: string; value: string };
  incomeLevel: { id: string; value: string };
}

async function main() {
  const response = await fetch(URL_);
  if (!response.ok) throw new Error(`World Bank API: ${response.status}`);
  const [, rows] = (await response.json()) as [unknown, Row[]];
  // Aggregates (regions, income groups themselves) carry the region "NA": only economies are kept.
  const economies = rows.filter((r) => r.region.id !== "NA" && /^[A-Z]{2}$/.test(r.iso2Code));
  const names = (pick: (r: Row) => { id: string; value: string }) =>
    Object.fromEntries(economies.map((r) => [pick(r).id, pick(r).value.trim()]));
  const out = {
    source: {
      publisher: "World Bank",
      url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups",
      api: URL_,
      retrieved: new Date().toISOString().slice(0, 10),
    },
    regions: names((r) => r.region),
    incomes: names((r) => r.incomeLevel),
    economies: Object.fromEntries(
      economies
        .sort((a, b) => a.iso2Code.localeCompare(b.iso2Code))
        .map((r) => [r.iso2Code, { region: r.region.id, income: r.incomeLevel.id }]),
    ),
  };
  writeFileSync("src/lib/config/world/groups.json", `${JSON.stringify(out, null, 2)}\n`);
  console.log(`${economies.length} economies, ${Object.keys(out.regions).length} regions`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
