/**
 * Which of a government's own plans and dealings answer each want of the six doors (doors.ts). Each
 * level lists only what it decides itself; a town's come before its canton's and country's
 * (government/official.ts). A new place adds its list here, and nothing else names its dealings.
 */
export interface WantWay {
  plan?: string;
  dealings?: readonly string[];
}
export type WantWays = Readonly<Record<string, WantWay>>;

export const ZURICH_WANTS: WantWays = {
  landlord: { plan: "landlord-letter", dealings: ["rent-notice", "home-defects"] },
  "find-flat": { plan: "renting", dealings: ["city-flat"] },
  moving: { plan: "moving-here", dealings: ["move-out"] },
  build: { plan: "building", dealings: ["building-permit"] },
  waste: { dealings: ["bulky-waste"] },
  tax: { plan: "tax-time" },
  "job-lost": { plan: "losing-a-job" },
  wages: { dealings: ["wage-claim"] },
  start: { plan: "starting-a-business" },
  premises: { dealings: ["restaurant"] },
  room: { dealings: ["rent-room", "public-event"] },
  passport: { dealings: ["passport"] },
  proof: { dealings: ["residence-confirmation"] },
  certificates: { dealings: ["civil-papers"] },
  baby: { plan: "having-a-baby", dealings: ["birth"] },
  childcare: { dealings: ["childcare-subsidy"] },
  school: { dealings: ["kindergarten"] },
  marry: { plan: "marrying", dealings: ["marry"] },
  death: { plan: "a-death", dealings: ["death"] },
  "old-age": { plan: "getting-older", dealings: ["home-care"] },
};

export const CANTON_ZURICH_WANTS: WantWays = {
  "job-lost": { dealings: ["unemployment"] },
  premium: { dealings: ["premium-reduction"] },
  start: { dealings: ["sole-business"] },
  premises: { dealings: ["gmbh"] },
  residence: { dealings: ["residence-permit"] },
  car: { dealings: ["register-car"] },
  licence: { dealings: ["lost-licence", "driving-licence-exchange", "learner-permit"] },
};

export const SWITZERLAND_WANTS: WantWays = {
  passport: { dealings: ["ch-passport"] },
  record: { dealings: ["ch-criminal-record"] },
};

export const VADUZ_WANTS: WantWays = {
  landlord: { plan: "landlord-letter" },
  "find-flat": { dealings: ["vaduz-flat"] },
  moving: { plan: "moving-here", dealings: ["vaduz-move"] },
  build: { dealings: ["vaduz-building"] },
  waste: { dealings: ["vaduz-waste"] },
  tax: { plan: "tax-time", dealings: ["vaduz-tax"] },
  start: { plan: "starting-a-business" },
  room: { dealings: ["vaduz-rooms"] },
  proof: { dealings: ["vaduz-certificates"] },
};

export const LIECHTENSTEIN_WANTS: WantWays = {
  landlord: { dealings: ["li-tenancy"] },
  moving: { dealings: ["li-move"] },
  build: { dealings: ["li-building-permit"] },
  tax: { dealings: ["li-tax-return"] },
  "job-lost": { dealings: ["li-unemployment"] },
  premium: { dealings: ["li-premium-reduction"] },
  start: { dealings: ["li-business"] },
  passport: { dealings: ["li-passport"] },
  residence: { dealings: ["li-permit-renewal"] },
  proof: { dealings: ["li-residence"] },
  record: { dealings: ["li-criminal-record"] },
  car: { dealings: ["li-car"] },
  licence: { dealings: ["li-driving-licence"] },
  certificates: { dealings: ["li-civil-papers"] },
  baby: { dealings: ["li-birth"] },
  school: { dealings: ["li-school"] },
  marry: { dealings: ["li-marry"] },
  death: { dealings: ["li-death"] },
  "old-age": { dealings: ["li-pension"] },
};
