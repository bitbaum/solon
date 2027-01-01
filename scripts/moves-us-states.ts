/**
 * Writes data/places/united-states/state-to-state-moves.json (source
 * `us-irs-state-migration`, adapter `packed_flows`) from the IRS's state-to-state files
 * (https://www.irs.gov/statistics/soi-tax-stats-migration-data).
 *
 * Download into an empty folder: stateinflow<yy><yy>.csv from 2011-12 on, and
 * the state zips of the years before (<y>to<y>statemigration.zip,
 * state<yy><yy>.zip). Then, with xlrd in a venv:
 *
 *   <venv>/bin/python -I scripts/moves-xls-rows.py <folder>/*.zip > <elsewhere>/sheets.json
 *   pnpm exec tsx scripts/moves-us-states.ts <folder> <elsewhere>/sheets.json
 *
 * It stops if a year lacks a state.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  IRS_MEASURES,
  parseInflowCsv,
  parseInflowSheet,
  US_STATE_NAMES,
  type Cell,
} from "../src/lib/config/places/readers/us-irs-migration";
import {
  packFlows,
  packedFlowsText,
  type CountedMove,
} from "../src/lib/places/adapters/packed-flows";

const [folder, sheetsFile] = process.argv.slice(2);
if (!folder || !sheetsFile) throw new Error("usage: moves-us-states.ts <folder> <sheets.json>");

const all: CountedMove[] = [];
const seen = new Map<number, Map<string, number>>();
function take(year: number, moves: readonly CountedMove[]) {
  const states = seen.get(year) ?? new Map<string, number>();
  seen.set(year, states);
  for (const move of moves) {
    all.push(move);
    if (move.measure === "people") states.set(move.to, (states.get(move.to) ?? 0) + 1);
  }
}

for (const name of readdirSync(folder)) {
  const csv = /^stateinflow(\d\d)(\d\d)\.csv$/.exec(name);
  if (csv) {
    const year = 2000 + Number(csv[2]);
    take(year, parseInflowCsv(readFileSync(join(folder, name), "utf8"), year));
  }
}

const zips = JSON.parse(readFileSync(sheetsFile, "utf8")) as Record<
  string,
  Record<string, Cell[][]>
>;
for (const [zip, sheets] of Object.entries(zips)) {
  const old = /^\d{4}to(\d{4})statemigration\.zip$/.exec(zip)?.[1];
  const year = old ? Number(old) : 2000 + Number(/^state\d\d(\d\d)\.zip$/.exec(zip)?.[1]);
  if (!Number.isFinite(year)) throw new Error(`which year is ${zip}?`);
  const done = new Set<string>();
  for (const [member, rows] of Object.entries(sheets)) {
    const sheet = parseInflowSheet(rows, year);
    if (!sheet) continue;
    if (done.has(sheet.to))
      throw new Error(`${zip}: two inflow sheets for ${sheet.to} (${member})`);
    done.add(sheet.to);
    take(year, sheet.moves);
  }
}

for (const [year, states] of [...seen].sort((a, b) => a[0] - b[0])) {
  const fewest = Math.min(...states.values());
  console.log(`${year}: ${states.size} states, fewest origins ${fewest}`);
  if (states.size !== US_STATE_NAMES.size || fewest < 40)
    throw new Error(`${year}: a state or most of its origins are missing`);
}

const packed = packFlows(IRS_MEASURES, all, US_STATE_NAMES);
writeFileSync("data/places/united-states/state-to-state-moves.json", packedFlowsText(packed));
console.log(`${all.length} moves, ${packed.pairs.length} pairs`);
