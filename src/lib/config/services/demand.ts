/**
 * What people want from the authorities, and how much: the list that is worked
 * down. From the National E-Government Study 2025 (Digital Public Services
 * Switzerland and SECO, p. 22 f.): of the population, how many per cent have
 * done it online (`did`) and how many would like to (`wish`). A high wish is a
 * need nobody meets yet. Liechtenstein publishes no such figures, so its people
 * are served in the same order. What each place has of it is worked out from
 * the dealings and plans themselves (lib/government/demand.ts), never noted here.
 */
export interface Demand {
  id: string;
  did: number;
  wish: number;
  /** The dealing for it at every level and in every place; a place has the first of its own. */
  dealings: readonly string[];
  /** The life event that takes a person through it, with dates and letters. */
  plan?: string;
  /** Among the first things a place's page offers. */
  front?: true;
}

export const DEMAND: readonly Demand[] = [
  {
    id: "tax return",
    did: 76,
    wish: 9,
    dealings: ["tax-return", "ch-tax-return", "li-tax-return"],
    front: true,
  },
  {
    id: "more time for the tax return",
    did: 56,
    wish: 22,
    dealings: ["tax-return", "vaduz-tax", "ch-tax-return", "li-tax-return"],
    plan: "tax-time",
  },
  { id: "rail day pass", did: 52, wish: 26, dealings: ["ch-day-pass"], front: true },
  {
    id: "debt-register extract",
    did: 50,
    wish: 25,
    dealings: ["debt-extract", "ch-debts", "li-debts"],
    front: true,
  },
  { id: "motorway vignette", did: 48, wish: 22, dealings: ["ch-vignette"] },
  {
    id: "criminal record",
    did: 47,
    wish: 26,
    dealings: ["ch-criminal-record", "li-criminal-record"],
    front: true,
  },
  {
    id: "vehicle inspection",
    did: 46,
    wish: 27,
    dealings: ["vehicle-inspection", "ch-driving", "li-car"],
    front: true,
  },
  {
    id: "proof of residence",
    did: 39,
    wish: 40,
    dealings: ["residence-confirmation", "vaduz-certificates", "li-residence"],
    front: true,
  },
  {
    id: "parking card",
    did: 34,
    wish: 23,
    dealings: ["parking-card", "vaduz-parking"],
    front: true,
  },
  {
    id: "moving",
    did: 28,
    wish: 43,
    dealings: ["move-within", "vaduz-move", "ch-move", "li-move"],
    plan: "moving-here",
  },
  {
    id: "certificate of origin (Heimatschein)",
    did: 27,
    wish: 38,
    dealings: ["civil-papers", "li-civil-papers"],
  },
  {
    id: "health insurance premium reduction",
    did: 22,
    wish: 30,
    dealings: ["premium-reduction", "ch-health-insurance", "li-premium-reduction"],
    front: true,
  },
  {
    id: "register or deregister a vehicle",
    did: 21,
    wish: 43,
    dealings: ["register-car", "ch-driving", "li-car"],
  },
  { id: "number plate", did: 19, wish: 39, dealings: ["register-car", "ch-driving", "li-car"] },
  {
    id: "land-register extract",
    did: 18,
    wish: 27,
    dealings: ["land-register", "li-land-register"],
  },
  {
    id: "replacement driving licence",
    did: 17,
    wish: 43,
    dealings: ["lost-licence", "ch-driving", "li-driving-licence"],
  },
  { id: "family certificate", did: 17, wish: 42, dealings: ["civil-papers", "li-civil-papers"] },
  { id: "renting a public room", did: 17, wish: 31, dealings: ["rent-room", "vaduz-rooms"] },
  { id: "birth certificate", did: 15, wish: 40, dealings: ["civil-papers", "li-civil-papers"] },
  { id: "reporting an offence", did: 11, wish: 45, dealings: ["report-theft", "vaduz-police"] },
  { id: "registering a pet", did: 9, wish: 17, dealings: ["dog", "vaduz-dog"] },
  {
    id: "registering as unemployed",
    did: 9,
    wish: 19,
    dealings: ["unemployment", "ch-unemployment", "li-unemployment"],
  },
  { id: "event permit", did: 9, wish: 23, dealings: ["public-event"] },
  { id: "marriage certificate", did: 9, wish: 31, dealings: ["civil-papers", "li-civil-papers"] },
  {
    id: "settlement permit",
    did: 7,
    wish: 15,
    dealings: ["settlement-permit", "ch-residence-permit", "li-permit-renewal"],
  },
  { id: "kindergarten and day school", did: 7, wish: 16, dealings: ["kindergarten", "li-school"] },
  { id: "nursery", did: 7, wish: 11, dealings: ["childcare-subsidy"] },
  {
    id: "building permit",
    did: 7,
    wish: 27,
    dealings: ["building-permit", "vaduz-building", "li-building-permit"],
  },
  {
    id: "work permit",
    did: 6,
    wish: 19,
    dealings: ["residence-permit", "ch-residence-permit", "li-work-permit"],
  },
  { id: "land-register entry", did: 5, wish: 29, dealings: ["land-register", "li-land-register"] },
  { id: "death certificate", did: 4, wish: 34, dealings: ["civil-papers", "li-civil-papers"] },
  { id: "place in an old-age home", did: 2, wish: 24, dealings: ["home-care"] },
];
