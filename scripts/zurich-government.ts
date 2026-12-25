/**
 * Every office of the City and Canton of Zürich and every service the city
 * offers online, read from what they publish themselves:
 *
 *   pnpm run zurich:government
 *
 * Writes src/lib/config/services/zurich/{offices,services}.json. Refuses to
 * write when far fewer came back than are held, so a page that changed its
 * shape leaves the old list standing instead of emptying it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  directory,
  officeFromCityPage,
  officesFromDirectory,
  servicesFromRegister,
  type Office,
} from "@/lib/config/services/zurich/parse";
import { ZURICH_COURT_OFFICES } from "@/lib/config/services/zurich/court-offices";

const OUT = "src/lib/config/services/zurich";
const CANTON =
  "https://www.zh.ch/de/politik-staat/kanton/kantonale-verwaltung/behoerdenverzeichnis/_jcr_content/main/edirectory.zhweb-edirectory.zhweb-no-cache.json";
const CITY = "https://www.stadt-zuerich.ch";
const REGISTER = `${CITY}/app/mkfewww/api/public`;
const ADMINISTRATION = `${CITY}/de/politik-und-verwaltung/stadtverwaltung/`;
const DEBT = `${CITY}/de/lebenslagen/einwohner-services/betreibungen/betreibungsaemter/`;
/** Pages of the administration that are no office. */
const NOT_AN_OFFICE = /\/(ueber|oeffnungszeiten|organigramm)\.html$/;

async function get(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; SolonBot; +https://solon.orangecat.ch)" },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

async function cityOffices(): Promise<Omit<Office, "slug">[]> {
  const sitemap = await (await get(`${CITY}/de.sitemap.xml`)).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1]!)
    .filter(
      (url) =>
        !NOT_AN_OFFICE.test(url) &&
        ((url.startsWith(ADMINISTRATION) &&
          url.slice(ADMINISTRATION.length).split("/").length <= 2) ||
          url.startsWith(DEBT)),
    )
    .sort();
  const html = new Map<string, string>();
  // One at a time, unhurried: it is a public office's server.
  for (const url of pages) {
    html.set(url, await (await get(url)).text());
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  return pages.flatMap((url) => {
    const parent = `${url.slice(0, url.lastIndexOf("/"))}.html`;
    const department = html.has(parent)
      ? officeFromCityPage(html.get(parent)!, parent)?.name
      : undefined;
    const office = officeFromCityPage(html.get(url)!, url, department);
    return office ? [office] : [];
  });
}

/** What is held now, so a broken read is noticed. */
const held = (file: string): number =>
  existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")).items as unknown[]).length : 0;

function write(name: string, items: readonly unknown[], least: number): void {
  const file = `${OUT}/${name}.json`;
  const floor = Math.max(least, Math.floor(held(file) * 0.8));
  if (items.length < floor)
    throw new Error(`${name}: ${items.length} read, at least ${floor} expected; nothing written`);
  const readOn = new Date().toISOString().slice(0, 10);
  writeFileSync(file, `${JSON.stringify({ readOn, items }, null, 1)}\n`);
  console.log(`${name}: ${items.length}`);
}

async function main(): Promise<void> {
  const [canton, services, procedures, topics, city] = await Promise.all([
    get(CANTON).then((r) => r.json()),
    get(`${REGISTER}/businessservices/`).then((r) => r.json()),
    get(`${REGISTER}/vevv`).then((r) => r.json()),
    get(`${REGISTER}/businessservices/topics`).then((r) => r.json()),
    cityOffices(),
  ]);
  write("services", servicesFromRegister(services, procedures, topics), 100);
  write(
    "offices",
    directory([...city, ...ZURICH_COURT_OFFICES, ...officesFromDirectory(canton)]),
    1000,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
