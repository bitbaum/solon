/**
 * Reads what the canton and the City of Zürich publish about their own offices
 * into one shape: who there is, how to reach them, what can be done online and
 * by which channel a formal submission is legally received. Pure: the script
 * scripts/zurich-government.ts fetches, this reads.
 *
 *   canton  zh.ch "Behördenverzeichnis": every authority of the canton, the
 *           districts, the communes, the courts and the churches, with the
 *           electronic channel each one receives submissions by.
 *   city    stadt-zuerich.ch: each office's own page, and the public register
 *           of the city's procedures and online services.
 *
 * Persons are left out on purpose. The canton's directory names the people who
 * lead each body; a page about an office needs the office, not a copy of who
 * works there that goes stale.
 */

/** How an authority receives a formal submission electronically, as it states it. */
export interface Filing {
  /** What the channel is for ("Eingaben Rekurse"). */
  title: string;
  channel: string;
  channelUrl?: string;
  /** The address to send to: an email on a secure mail service, or a code on justitia.swiss. */
  address?: string;
  addressUrl?: string;
}

export type OfficeLevel =
  "country" | "city" | "canton" | "district" | "commune" | "court" | "church" | "other";

export interface Office {
  slug: string;
  name: string;
  level: OfficeLevel;
  /** The bodies it belongs to, outermost first. */
  within: string[];
  /** The city's short name for it ("BVA"), which its services carry. */
  code?: string;
  phone?: string;
  email?: string;
  website?: string;
  /** Lines of the postal address. */
  address?: string[];
  filing?: Filing[];
  /** The page these facts were read from. */
  source: string;
}

export interface CityService {
  id: string;
  title: string;
  description: string;
  topics: string[];
  /** The short name of the office that decides ("STAPO"); absent where the city names none. */
  office?: string;
  officeName?: string;
  /** The proof of identity asked for: 300 is a checked identity, 400 also the AHV number. */
  login?: 300 | 400;
  formats?: string;
  links: { label: string; url: string }[];
}

const CITY = "https://www.stadt-zuerich.ch";
export const DIRECTORY_PAGE =
  "https://www.zh.ch/de/politik-staat/kanton/kantonale-verwaltung/behoerdenverzeichnis.html";
export const REGISTER_PAGE = `${CITY}/de/service/staedtisches-verfahrensverzeichnis.html`;

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

const text = (value: unknown): string | undefined => {
  const clean = typeof value === "string" ? value.replace(/[\s\u200b]+/g, " ").trim() : "";
  return clean || undefined;
};

/** A web address as a safe https link, or nothing: what a page offers to open is never a script. */
export function httpsUrl(value: unknown, base?: string): string | undefined {
  const raw = text(value);
  if (!raw) return undefined;
  try {
    const url = new URL(raw, base);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

interface RawContact {
  title?: string;
  relevantChannel?: { linkTitle?: string; link?: string };
  electronicAddress?: { linkTitle?: string; link?: string };
}
interface RawOrganisation {
  type: string;
  title: string;
  phone?: string;
  email?: string;
  website?: string;
  organisations?: RawOrganisation[];
  electronicContacts?: RawContact[];
}

/** Titles that only sort the tree; a reader is told the body, not the drawer it lies in. */
const DRAWERS = new Set([
  "Exekutive",
  "Legislative",
  "Judikative",
  "Bereiche",
  "Behörden",
  "Gemeinden",
  "Bezirke",
  "Ämter und Bereiche",
  "Ämter und Fachstellen",
  "Verwaltungseinheiten",
  "Abteilung",
  "Abteilungen",
  "Organisation",
  "Organisationen",
]);

function levelOf(path: readonly string[]): OfficeLevel {
  if (path[0] === "Judikative") return "court";
  if (path[1] === "Gemeinden") return "commune";
  if (path[1] === "Bezirke") return "district";
  if (path[1]?.startsWith("Kirchen")) return "church";
  if (path[1] === "Kantonale Verwaltung" || path[1] === "Regierungsrat") return "canton";
  return path[0] === "Legislative" ? "canton" : "other";
}

function filingOf(contacts: readonly RawContact[] = []): Filing[] {
  return contacts.flatMap((c) => {
    const title = text(c.title);
    const channel = text(c.relevantChannel?.linkTitle);
    // How an authority corresponds with its own staff is no way in for anyone else.
    if (!title || !channel || /Personalverfahren/.test(title)) return [];
    const address = text(c.electronicAddress?.linkTitle);
    return [
      {
        title,
        channel,
        channelUrl: httpsUrl(c.relevantChannel?.link),
        address,
        addressUrl:
          httpsUrl(c.electronicAddress?.link) ??
          (address?.startsWith("http") ? httpsUrl(address) : undefined),
      },
    ];
  });
}

/**
 * Gives every office an address of its own: its name, and where several share
 * one, the bodies above it, nearest first, until they differ. Never a number
 * from the order they came in: a link to an office must mean the same office
 * after the next refresh. Two that nothing tells apart are one entry.
 */
function withSlugs(offices: Omit<Office, "slug">[]): Office[] {
  let open = offices.map((office) => ({ office, slug: slugify(office.name), above: 0 }));
  for (let round = 0; round < 6; round++) {
    const count = new Map<string, number>();
    for (const o of open) count.set(o.slug, (count.get(o.slug) ?? 0) + 1);
    if (![...count.values()].some((n) => n > 1)) break;
    open = open.map((o) => {
      const next = o.office.within[o.office.within.length - 1 - o.above];
      return count.get(o.slug)! > 1 && next
        ? { ...o, slug: slugify(`${o.slug} ${next}`), above: o.above + 1 }
        : o;
    });
  }
  const seen = new Set<string>();
  return open.flatMap(({ office, slug }) => {
    if (seen.has(slug)) return [];
    seen.add(slug);
    return [{ slug, ...office }];
  });
}

/** Every authority in the canton's directory that can be reached somehow. */
export function officesFromDirectory(json: unknown): Omit<Office, "slug">[] {
  const out: Omit<Office, "slug">[] = [];
  const walk = (o: RawOrganisation, path: string[]) => {
    const title = text(o.title) ?? "";
    if (o.type === "authority") {
      const level = levelOf([...path, title]);
      const filing = filingOf(o.electronicContacts);
      const office = {
        name:
          level === "commune" ? (title === "Zürich" ? "Stadt Zürich" : `Gemeinde ${title}`) : title,
        level,
        within: path.filter((p) => !DRAWERS.has(p)),
        phone: text(o.phone),
        email: text(o.email),
        website: httpsUrl(o.website),
        ...(filing.length ? { filing } : {}),
        source: DIRECTORY_PAGE,
      };
      if (office.phone || office.email || office.website || filing.length) out.push(office);
    }
    for (const child of o.organisations ?? []) walk(child, [...path, title]);
  };
  for (const root of (json as { rootOrganisations: RawOrganisation[] }).rootOrganisations)
    walk(root, []);
  return out;
}

const decode = (html: string): string =>
  html
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(Number.parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

const list = <T>(value: string | undefined): T[] => {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
};

/** An office of the city from its own page: the name it gives itself and its contact block. */
export function officeFromCityPage(
  html: string,
  url: string,
  department?: string,
): Omit<Office, "slug"> | null {
  const name = text(decode(html.match(/property="og:title" content="([^"]*)"/)?.[1] ?? ""));
  if (!name) return null;
  const block = html.match(/<stzh-contact\b([^>]*(?:"[^"]*"[^>]*)*?)>/)?.[1] ?? "";
  const attributes = new Map(
    [...block.matchAll(/([a-z-]+)="([^"]*)"/g)].map((m) => [m[1]!, decode(m[2]!)]),
  );
  const street = list<string>(attributes.get("street"))
    .map(text)
    .filter((s): s is string => Boolean(s));
  const town = [attributes.get("postal-code"), attributes.get("location")]
    .map(text)
    .filter(Boolean)
    .join(" ");
  const phone = list<{ type?: string; number?: string }>(attributes.get("numbers")).find(
    (n) => n.type?.toLowerCase() === "tel",
  )?.number;
  const code = url.match(/\/([a-z]+)\.html$/)?.[1]?.toUpperCase();
  return {
    name,
    level: "city",
    within: ["Stadt Zürich", ...(department ? [department] : [])],
    ...(code ? { code } : {}),
    phone: text(phone),
    website: url,
    ...(street.length && town ? { address: [name, ...street, town] } : {}),
    source: url,
  };
}

/** The canton's authorities and the city's offices as one list, each with its own address. */
export const directory = (offices: Omit<Office, "slug">[]): Office[] => withSlugs(offices);

interface RawService {
  id: string;
  title: string;
  description?: string;
  topic?: string[];
  serviceUrls?: { label?: string; url?: string }[];
}
interface RawProcedure {
  serviceId: string;
  agovLevel?: string;
  fileFormats?: string;
  serviceDepartment?: string;
}

/**
 * The services a person can start themselves. A procedure without an entry
 * ("kein entry point") is one only the city can open, and is no help to
 * someone looking for a way in.
 */
export function servicesFromRegister(
  services: { services: RawService[] },
  procedures: RawProcedure[],
  topics: { topicId: string; title: string }[],
): CityService[] {
  const rules = new Map(procedures.map((p) => [p.serviceId, p]));
  const names = new Map(topics.map((t) => [t.topicId, t.title]));
  return services.services.flatMap((s) => {
    const links = (s.serviceUrls ?? []).flatMap((l) => {
      const raw = text(l.url);
      // "YEAR1" stands for a school year the city's own page fills in.
      if (!raw || /\s/.test(raw) || /YEAR\d/.test(raw)) return [];
      const url = httpsUrl(raw, CITY);
      return url ? [{ label: text(l.label) ?? "", url }] : [];
    });
    if (links.length === 0) return [];
    const rule = rules.get(s.id);
    const named = text(rule?.serviceDepartment);
    const code = named?.match(/\(([^)]+)\)$/)?.[1]?.toUpperCase();
    const level = rule?.agovLevel?.match(/300|400/)?.[0];
    return [
      {
        id: s.id.replace(/^eszh-leistung-/, ""),
        title: text(s.title) ?? "",
        description: text(s.description) ?? "",
        topics: (s.topic ?? []).map((t) => names.get(t)).filter((t): t is string => Boolean(t)),
        ...(code ? { office: code } : {}),
        ...(named ? { officeName: named.replace(/\s*\([^)]*\)$/, "") } : {}),
        ...(level ? { login: Number(level) as 300 | 400 } : {}),
        ...(text(rule?.fileFormats) ? { formats: text(rule?.fileFormats) } : {}),
        links,
      },
    ];
  });
}
