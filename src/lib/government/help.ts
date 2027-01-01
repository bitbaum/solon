/** The needs of a place's people, each with who helps there: the authorities and everybody else. */
import { DANGER, MOST_NEEDED, NEEDS, type Helper, type Need } from "@/lib/config/services/help";
import { textIn } from "@/lib/config/services/types";
import {
  dealingsOf,
  GOVERNMENTS,
  lineOf,
  placePath,
  processIn,
  taskView,
  type Government,
  type TaskView,
} from "./governments";
import { pageChanged } from "./watch";

/** Every organisation once, for the weekly check. */
export const HELPERS: readonly Helper[] = [...new Set(GOVERNMENTS.flatMap((g) => g.helpers ?? []))];

/** Those who help in a place: its own first, then those of every level above. */
export const helpersOf = (government: Government): Helper[] =>
  lineOf(government).flatMap((g) => g.helpers ?? []);

/** The day the organisations of a place were read; undefined where the shared day holds. */
export const helpReadOn = (government: Government): string | undefined =>
  lineOf(government).find((g) => g.helpReadOn)?.helpReadOn;

/** Whom to call first, for the needs where somebody may be in danger; null for the others. */
export const dangerLine = (government: Government, need: string, locale: string): string | null =>
  DANGER.needs.some((n) => n === need)
    ? textIn(DANGER.text, locale).replace("{phone}", government.help.police)
    : null;

export interface NeedOf {
  need: Need;
  helpers: Helper[];
}
/** The needs somebody beside the offices helps with here. */
export const needsOf = (government: Government): NeedOf[] => {
  const all = helpersOf(government);
  return NEEDS.map((need) => ({
    need,
    // Who helps for nothing comes before who charges for it.
    helpers: all
      .filter((h) => h.needs.includes(need.id))
      .sort((a, b) => Number(a.business ?? false) - Number(b.business ?? false)),
  })).filter((n) => n.helpers.length > 0);
};
export const needIn = (government: Government, id: string): NeedOf | null =>
  needsOf(government).find(({ need }) => need.id === id) ?? null;
/** The needs a dealing is one answer to. */
export const needsWith = (government: Government, dealing: string): NeedOf[] =>
  needsOf(government).filter(({ need }) => need.dealings.includes(dealing));
/** The needs a person's own words name. */
export const needsSaid = (government: Government, words: string): NeedOf[] =>
  needsOf(government).filter(({ need }) => need.said.test(words));

/** The dealings for a need that hold in a place. */
export const dealingsFor = (government: Government, need: Need) => {
  const here = dealingsOf(government);
  return need.dealings.flatMap((id) => here.find((p) => p.id === id) ?? []);
};

export const helpPath = (government: Government, need?: string) =>
  `${placePath(government)}/help${need ? `/${need}` : ""}`;

export interface HelperView {
  id: string;
  name: string;
  official: boolean;
  business: boolean;
  ours: boolean;
  does: string;
  terms: string | null;
  when: string | null;
  where: string | null;
  phone: string | null;
  url: string;
  changed: boolean;
}
export const helperView = (h: Helper, locale: string): HelperView => ({
  id: h.id,
  name: h.name,
  official: h.official ?? false,
  business: h.business ?? false,
  ours: h.ours ?? false,
  does: textIn(h.does, locale),
  terms: h.terms ? textIn(h.terms, locale) : null,
  when: h.when ? textIn(h.when, locale) : null,
  where: h.where ?? null,
  phone: h.phone ?? null,
  url: h.url,
  changed: pageChanged(h),
});

export interface NeedView {
  id: string;
  href: string;
  title: string;
  helpers: HelperView[];
  tasks: TaskView[];
}
export const needView = (
  { need, helpers }: NeedOf,
  locale: string,
  government: Government,
): NeedView => ({
  id: need.id,
  href: helpPath(government, need.id),
  title: textIn(need.title, locale),
  helpers: helpers.map((h) => helperView(h, locale)),
  tasks: dealingsFor(government, need).map((p) => taskView(p, locale, government)),
});

/** What most people come for, as this place has it. */
export const mostNeeded = (government: Government, locale: string): TaskView[] => {
  const here = new Set(dealingsOf(government).map((p) => p.id));
  const own = lineOf(government).find((g) => g.most)?.most;
  return (own?.map((id) => [id]) ?? MOST_NEEDED).flatMap((ids) => {
    const id = ids.find((i) => here.has(i));
    const process = id ? processIn(government, id) : null;
    return process ? [taskView(process, locale, government)] : [];
  });
};
