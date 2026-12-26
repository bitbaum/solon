/** Every dealing with Zürich's authorities written out in full, and the life events that join them. */
import { ZURICH_CITY } from "../../zurich-city";
import { ASSOCIATION } from "./association";
import { BUSINESS } from "./business";
import { CANTON_MORE } from "./canton-more";
import { CITY } from "./city";
import { CITY_MORE } from "./city-more";
import { CIVIC } from "./civic";
import { DISPUTES } from "./disputes";
import { EVERYDAY } from "./everyday";
import { FAMILY } from "./family";
import { MONEY } from "./money";
import { RESIDENCE } from "./residence";
import type { Process, Topic } from "./shape";
import { TROUBLE } from "./trouble";

export { EVENTS, type LifeEvent } from "./events";
export { PERMIT_NAMES, ruleFor } from "./permits";
export { RESIDENCE_PERMITS, type Permit, type PermitRule, type Verdict } from "./shape";
export { REMEDIES } from "./remedies";
export type { Process, Topic } from "./shape";

const READ_ON = "2026-12-25";
const READ_LATER = new Set([
  ...[...CIVIC, ...TROUBLE].map((p) => p.id),
  "bulky-waste",
  "weapon-permit",
]);
/** The day the pages behind a process were read. */
export const readOnOf = ({ id, readOn }: Process): string =>
  readOn
    ? readOn
    : ZURICH_CITY.tasks.some((task) => task.id === id)
      ? ZURICH_CITY.readOn
      : READ_LATER.has(id)
        ? "2026-12-26"
        : READ_ON;
export const TOPICS: readonly Topic[] = [
  "home",
  "family",
  "work",
  "money",
  "residence",
  "everyday",
  "business",
  "disputes",
];
export const PROCESSES: readonly Process[] = [
  ...CITY,
  ...FAMILY,
  ...MONEY,
  ...RESIDENCE,
  ...EVERYDAY,
  ...TROUBLE,
  ...CIVIC,
  ...BUSINESS,
  ...ASSOCIATION,
  ...DISPUTES,
  ...CITY_MORE,
  ...CANTON_MORE,
];
