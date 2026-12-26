/**
 * The offices: Zürich's directory of every office, and every service the city
 * takes online (src/lib/config/services/zurich/, read from the authorities'
 * own pages by scripts/zurich-government.ts), with the offices the other
 * governments name themselves. Server only: the directory is a megabyte.
 */
import type { Process } from "@/lib/config/services/process";
import { textIn } from "@/lib/config/services/types";
import { LABOUR_COURT, TENANCY_BOARD } from "@/lib/config/services/zurich/court-offices";
import officesFile from "@/lib/config/services/zurich/offices.json";
import type { CityService, Office } from "@/lib/config/services/zurich/parse";
import { SERVICE_OFFICES } from "@/lib/config/services/zurich/profiles";
import servicesFile from "@/lib/config/services/zurich/services.json";
import { SERVICE_TITLES_EN } from "@/lib/config/services/zurich/titles-en";
import type { EverydayOffice } from "@/lib/law/ask/everyday";
import { dealingsOf, GOVERNMENTS, lineOf, placePath, ZURICH, type Government } from "./governments";

export const ZURICH_OFFICES = officesFile.items as Office[];
export const ZURICH_SERVICES = servicesFile.items as CityService[];
export const ZURICH_READ_ON = officesFile.readOn;

const ELSEWHERE = GOVERNMENTS.flatMap((g) => (g.offices ?? []).map((o) => [o, g] as const));
const homes = new Map(ELSEWHERE.map(([o, g]) => [o.slug, g]));
const bySlug = new Map([...ZURICH_OFFICES, ...ELSEWHERE.map(([o]) => o)].map((o) => [o.slug, o]));
const byCode = new Map(ZURICH_OFFICES.flatMap((o) => (o.code ? [[o.code, o] as const] : [])));

export const officeBySlug = (slug: string): Office | null => bySlug.get(slug) ?? null;
/** The place whose pages an office is on. */
export const homeOf = (slug: string): Government => homes.get(slug) ?? ZURICH;
export const officePath = (slug: string): string => `${placePath(homeOf(slug))}/${slug}`;
/** The day an office's page was read. */
export const readOnOfOffice = (slug: string): string => homeOf(slug).readOn ?? ZURICH_READ_ON;
/** Whether Zürich's directory and the city's forms are this place's. */
export const isZurich = (government: Government): boolean =>
  lineOf(ZURICH).slice(0, 2).includes(government);
export const officesIn = (government: Government): Office[] => [
  ...(isZurich(government) ? ZURICH_OFFICES : []),
  ...lineOf(government).flatMap((g) => g.offices ?? []),
];
export const servicesIn = (government: Government): CityService[] =>
  government === ZURICH ? ZURICH_SERVICES : [];
export const processesOf = (office: Office): Process[] =>
  dealingsOf(homeOf(office.slug)).filter((p) => p.offices.includes(office.slug));
export const officeOf = (service: CityService): Office | null =>
  service.office
    ? (byCode.get(service.office) ?? null)
    : officeBySlug(SERVICE_OFFICES[service.id] ?? "");
export const servicesOf = (office: Office): CityService[] =>
  ZURICH_SERVICES.filter((s) => officeOf(s) === office);

/** The city's own online services for a process. */
export const servicesFor = (process: Process): CityService[] =>
  ZURICH_SERVICES.filter((s) => process.services?.includes(s.id));

const FIRST_OFFICES: Record<EverydayOffice, string> = {
  "tenancy-board": TENANCY_BOARD,
  "labour-court": LABOUR_COURT,
};
/** The office that hears an everyday dispute first (law/ask/everyday.ts). */
export const everydayOffice = (which: EverydayOffice): Office | null =>
  ZURICH_OFFICES.find((o) => o.name === FIRST_OFFICES[which]) ?? null;

/** A service as a reader sees it: the title they read, and the city's own when that is another. */
export interface ServiceView {
  id: string;
  title: string;
  official: string | null;
  description: string;
  office: { name: string; href: string | null } | null;
  login: 300 | 400 | null;
  formats: string | null;
  links: { label: string; url: string }[];
}
export interface OfficeView {
  slug: string;
  href: string;
  name: string;
  within: string[];
  phone: string | null;
  email: string | null;
  online: boolean;
}

export function serviceView(s: CityService, locale: string): ServiceView {
  const english = locale === "de" ? undefined : SERVICE_TITLES_EN[s.id];
  const translated = english && textIn({ en: english }, locale);
  const office = officeOf(s);
  return {
    id: s.id,
    title: translated ?? s.title,
    official: translated ? s.title : null,
    description: s.description,
    office: office
      ? { name: office.name, href: officePath(office.slug) }
      : s.officeName
        ? { name: s.officeName, href: null }
        : null,
    login: s.login ?? null,
    formats: s.formats ?? null,
    links: s.links,
  };
}

export const officeView = (o: Office): OfficeView => ({
  slug: o.slug,
  href: officePath(o.slug),
  name: o.name,
  within: o.within,
  phone: o.phone ?? null,
  email: o.email ?? null,
  online: Boolean(o.filing?.length),
});

/** The city's services by the city's own topics, for a reader who would rather look than type. */
export function servicesByTopic(locale: string): { topic: string; services: ServiceView[] }[] {
  const topics = [...new Set(ZURICH_SERVICES.flatMap((s) => s.topics))].sort((a, b) =>
    a.localeCompare(b, "de"),
  );
  return topics.map((topic) => ({
    topic,
    services: ZURICH_SERVICES.filter((s) => s.topics.includes(topic)).map((s) =>
      serviceView(s, locale),
    ),
  }));
}

/** The offices to list on the page, by who runs them; every other one is found by searching. */
export function officesByLevel(): { level: "city" | "canton" | "court"; offices: OfficeView[] }[] {
  const pick = (test: (o: Office) => boolean) => ZURICH_OFFICES.filter(test).map(officeView);
  return [
    { level: "city", offices: pick((o) => o.level === "city") },
    {
      level: "canton",
      offices: pick(
        (o) =>
          o.level === "canton" && o.within[0] === "Kantonale Verwaltung" && o.within.length <= 2,
      ),
    },
    {
      level: "court",
      offices: pick((o) => o.level === "court" && o.within.length <= 1),
    },
  ];
}
