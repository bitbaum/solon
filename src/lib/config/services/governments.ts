/**
 * The governments whose dealings are written out, each at its own level. A
 * dealing belongs to the level that decides it, and a place has its own
 * dealings and those of every level above it. Where a place tells one of
 * those for itself, with its own desk, fee and form, it names it in `covers`
 * and only the local one is shown there.
 *
 * So another canton or city is a file of what is different there and one entry
 * here; until it is written, its people have what holds in the whole country.
 */
import {
  LIECHTENSTEIN_HELPERS,
  SWISS_HELPERS,
  ZURICH_CITY_HELPERS,
  ZURICH_HELPERS,
  type Helper,
} from "./help";
import { LIFE, LIFE_OFFICES } from "./liechtenstein/life";
import { CALIFORNIA } from "./united-states/california";
import { UNITED_STATES } from "./united-states/federal";
import { SAN_FRANCISCO } from "./united-states/san-francisco";
import { VADUZ_EVENTS, VADUZ_OFFICES, VADUZ_OWN } from "./liechtenstein/vaduz";
import { WORK, WORK_OFFICES } from "./liechtenstein/work";
import type { LifeEvent } from "./life-event";
import type { Process } from "./process";
import { EVERYWHERE } from "./switzerland/everywhere";
import { FEDERAL, FEDERAL_OFFICES } from "./switzerland/federal";
import { VIOLENCE } from "./switzerland/violence";
import type { TaskText } from "./types";
import type { Office } from "./zurich/parse";
import {
  ZURICH_WANTS,
  CANTON_ZURICH_WANTS,
  SWITZERLAND_WANTS,
  VADUZ_WANTS,
  LIECHTENSTEIN_WANTS,
  type WantWays,
} from "./want-ways";
import { EVENTS, PROCESSES } from "./zurich/processes";
import { CANTON_IDS, SWISS_IDS } from "./zurich/processes/levels";

export interface Government {
  /** Its address: /government/<id>. */
  id: string;
  /** The place it governs, as the places have it. */
  path: string;
  level: "country" | "canton" | "state" | "city";
  /** False where the atlas has no page for it: its record is then the level above's. */
  atlas?: false;
  /** What most people come for here, where the order of ./demand.ts (a Swiss study) does not fit. */
  most?: readonly string[];
  /** The day its organisations' pages were read, where not HELP_READ_ON (./help.ts). */
  helpReadOn?: string;
  /** The government above it, whose dealings hold here too. */
  within?: string;
  /** As its people call the place, and as the level that decides. */
  place: TaskText;
  name: TaskText;
  /** Who should choose it. */
  hint: TaskText;
  processes: readonly Process[];
  /** Which of its own plans and dealings answer the six doors' wants. */
  wants?: WantWays;
  /** The language its offices are written to in; a level inherits it from the one above. */
  language?: "de" | "en";
  /** Its people hold Switzerland's residence permits (permit-guide.ts). */
  swissPermits?: true;
  /** Dealings of the levels above that this one tells for itself. */
  covers?: readonly string[];
  events?: readonly LifeEvent[];
  /** Organisations that help here where an authority does not, or sooner. */
  helpers?: readonly Helper[];
  /** Offices that are in no directory of their own. */
  offices?: readonly Office[];
  /** The day those offices' pages were read. */
  readOn?: string;
  /** How a question names it. */
  named?: RegExp;
  /** When someone may be in danger: the number of the police, and the dealings to show at once. */
  help: { police: string; crisis: string; violence: string };
}

const zurich = (test: (id: string) => boolean) => PROCESSES.filter((p) => test(p.id));

export const GOVERNMENTS: readonly Government[] = [
  {
    id: "zurich",
    wants: ZURICH_WANTS,
    path: "switzerland/zurich/bezirk-zurich/zurich",
    level: "city",
    within: "canton-zurich",
    place: {
      en: "Zürich",
      de: "Zürich",
      fr: "Zurich",
      it: "Zurigo",
      ru: "Цюрих",
      zh: "苏黎世",
      ja: "チューリッヒ",
      ko: "취리히",
    },
    name: {
      en: "City of Zürich",
      de: "Stadt Zürich",
      fr: "Ville de Zurich",
      it: "Città di Zurigo",
      ru: "Город Цюрих",
      zh: "苏黎世市",
      ja: "チューリッヒ市",
      ko: "취리히시",
    },
    hint: {
      en: "City, canton and Confederation together",
      de: "Stadt, Kanton und Bund zusammen",
      fr: "Ville, canton et Confédération ensemble",
      it: "Città, Cantone e Confederazione insieme",
      ru: "Город, кантон и Конфедерация вместе",
      zh: "市、州和联邦合在一处",
      ja: "市・州・連邦をまとめて",
      ko: "시, 칸톤, 연방을 한곳에",
    },
    processes: zurich((id) => !CANTON_IDS.has(id) && !SWISS_IDS.has(id)),
    covers: [
      "ch-move",
      "ch-tax-return",
      "ch-passport",
      "ch-debts",
      "ch-vote",
      "ch-tenancy",
      "ch-marry-divorce",
      "ch-social-help",
      "ch-family",
      "ch-inheritance",
      "ch-naturalisation",
    ],
    events: EVENTS,
    helpers: ZURICH_CITY_HELPERS,
    named: /z(ü|ue|u)ri(ch|go)?\b|цюрих|苏黎世|チューリッヒ|취리히/iu,
    help: { police: "117", crisis: "crisis", violence: "victim-support" },
  },
  {
    id: "canton-zurich",
    wants: CANTON_ZURICH_WANTS,
    path: "switzerland/zurich",
    level: "canton",
    within: "switzerland",
    place: {
      en: "Canton of Zürich",
      de: "Kanton Zürich",
      fr: "Canton de Zurich",
      it: "Cantone di Zurigo",
      ru: "Кантон Цюрих",
      zh: "苏黎世州",
      ja: "チューリッヒ州",
      ko: "취리히 칸톤",
    },
    name: {
      en: "Canton of Zürich",
      de: "Kanton Zürich",
      fr: "Canton de Zurich",
      it: "Cantone di Zurigo",
      ru: "Кантон Цюрих",
      zh: "苏黎世州",
      ja: "チューリッヒ州",
      ko: "취리히 칸톤",
    },
    hint: {
      en: "For Winterthur, Uster and every other commune",
      de: "Für Winterthur, Uster und jede andere Gemeinde",
      fr: "Pour Winterthour, Uster et toute autre commune",
      it: "Per Winterthur, Uster e ogni altro Comune",
      ru: "Для Винтертура, Устера и любой другой общины",
      zh: "适用于温特图尔、乌斯特和其他市镇",
      ja: "ヴィンタートゥール、ウスターなど他の自治体の方",
      ko: "빈터투어, 우스터 등 다른 모든 지역",
    },
    processes: zurich((id) => CANTON_IDS.has(id)),
    helpers: ZURICH_HELPERS,
    covers: [
      "ch-health-insurance",
      "ch-unemployment",
      "ch-pension",
      "ch-residence-permit",
      "ch-driving",
      "ch-violence",
    ],
    help: { police: "117", crisis: "crisis", violence: "victim-support" },
  },
  {
    id: "switzerland",
    wants: SWITZERLAND_WANTS,
    language: "de",
    swissPermits: true,
    path: "switzerland",
    level: "country",
    place: {
      en: "Switzerland",
      de: "Schweiz",
      fr: "Suisse",
      it: "Svizzera",
      ru: "Швейцария",
      zh: "瑞士",
      ja: "スイス",
      ko: "스위스",
    },
    name: {
      en: "All of Switzerland",
      de: "Ganze Schweiz",
      fr: "Toute la Suisse",
      it: "Tutta la Svizzera",
      ru: "Вся Швейцария",
      zh: "全瑞士",
      ja: "スイス全国",
      ko: "스위스 전역",
    },
    hint: {
      en: "For every other canton: what holds in the whole country",
      de: "Für alle anderen Kantone: was im ganzen Land gilt",
      fr: "Pour tous les autres cantons : ce qui vaut dans tout le pays",
      it: "Per tutti gli altri Cantoni: ciò che vale in tutto il Paese",
      ru: "Для всех других кантонов: что действует по всей стране",
      zh: "适用于其他各州：全国通用的规定",
      ja: "その他の州の方：全国共通の手続き",
      ko: "다른 모든 칸톤: 전국에 적용되는 것",
    },
    processes: [...EVERYWHERE, ...FEDERAL, VIOLENCE, ...zurich((id) => SWISS_IDS.has(id))],
    offices: FEDERAL_OFFICES,
    helpers: SWISS_HELPERS,
    readOn: "2026-12-26",
    help: { police: "117", crisis: "crisis", violence: "ch-violence" },
  },
  {
    id: "vaduz",
    wants: VADUZ_WANTS,
    path: "liechtenstein/oberland/vaduz",
    level: "city",
    within: "liechtenstein",
    place: {
      en: "Vaduz",
      de: "Vaduz",
      ru: "Вадуц",
      zh: "瓦杜兹",
      ja: "ファドゥーツ",
      ko: "파두츠",
    },
    name: {
      en: "Commune of Vaduz",
      de: "Gemeinde Vaduz",
      fr: "Commune de Vaduz",
      it: "Comune di Vaduz",
      ru: "Община Вадуц",
      zh: "瓦杜兹市镇",
      ja: "ファドゥーツ自治体",
      ko: "파두츠 자치단체",
    },
    hint: {
      en: "The commune and the country together",
      de: "Gemeinde und Land zusammen",
      fr: "La commune et le pays ensemble",
      it: "Il Comune e il Paese insieme",
      ru: "Община и страна вместе",
      zh: "市镇和国家合在一处",
      ja: "自治体と国をまとめて",
      ko: "자치단체와 나라를 한곳에",
    },
    processes: VADUZ_OWN,
    covers: ["li-move"],
    events: VADUZ_EVENTS,
    offices: VADUZ_OFFICES,
    readOn: "2026-12-28",
    named: /vaduz|вадуц|瓦杜兹|ファドゥーツ|파두츠/iu,
    help: { police: "117", crisis: "li-emergency", violence: "li-emergency" },
  },
  {
    id: "liechtenstein",
    wants: LIECHTENSTEIN_WANTS,
    language: "de",
    path: "liechtenstein",
    level: "country",
    place: {
      en: "Liechtenstein",
      de: "Liechtenstein",
      ru: "Лихтенштейн",
      zh: "列支敦士登",
      ja: "リヒテンシュタイン",
      ko: "리히텐슈타인",
    },
    name: {
      en: "Liechtenstein",
      de: "Liechtenstein",
      ru: "Лихтенштейн",
      zh: "列支敦士登",
      ja: "リヒテンシュタイン",
      ko: "리히텐슈타인",
    },
    hint: {
      en: "The country and its eleven communes",
      de: "Das Land und seine elf Gemeinden",
      fr: "Le pays et ses onze communes",
      it: "Il Paese e i suoi undici Comuni",
      ru: "Страна и её одиннадцать общин",
      zh: "全国及其十一个市镇",
      ja: "国と11の自治体",
      ko: "나라와 11개 지방자치단체",
    },
    processes: [...LIFE, ...WORK],
    offices: [...LIFE_OFFICES, ...WORK_OFFICES],
    helpers: LIECHTENSTEIN_HELPERS,
    readOn: "2026-12-26",
    named:
      /liechtenstein|лихтенштейн|列支敦士登|リヒテンシュタイン|리히텐슈타인|\b(schaan|balzers|triesen(berg)?|eschen|mauren|planken|gamprin|ruggell|schellenberg)\b/iu,
    help: { police: "117", crisis: "li-emergency", violence: "li-emergency" },
  },
  SAN_FRANCISCO,
  CALIFORNIA,
  UNITED_STATES,
];
