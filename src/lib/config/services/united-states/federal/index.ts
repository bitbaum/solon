import type { Government } from "../../governments";
import { en } from "../dealing";
import { FEDERAL_DEALINGS } from "./dealings";
import { UNITED_STATES_WANTS } from "./wants";

export const UNITED_STATES: Government = {
  id: "united-states",
  path: "united-states",
  level: "country",
  language: "en",
  place: en("United States"),
  name: en("United States"),
  hint: en("For every other state: what holds in the whole country"),
  processes: FEDERAL_DEALINGS,
  wants: UNITED_STATES_WANTS,
  most: ["us-tax-return", "us-passport", "us-itin", "us-work-permit", "us-asylum", "us-ein"],
  named: /\bunited states\b|\bU\.S\.A\b|\bUSA\b/iu,
  help: { police: "911", crisis: "us-crisis", violence: "us-violence" },
};
