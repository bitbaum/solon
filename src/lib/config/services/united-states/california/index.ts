import type { Government } from "../../government";
import { TO_DELAWARE } from "./delaware";
import { CALIFORNIA_ELSEWHERE } from "./elsewhere";
import { en } from "../dealing";
import { CALIFORNIA_DEALINGS } from "./dealings";
import { CALIFORNIA_WANTS } from "./wants";

export const CALIFORNIA: Government = {
  id: "california",
  path: "united-states/california",
  level: "state",
  within: "united-states",
  place: en("California"),
  name: en("State of California"),
  hint: en("For every other city and county in California"),
  processes: CALIFORNIA_DEALINGS,
  wants: CALIFORNIA_WANTS,
  elsewhere: CALIFORNIA_ELSEWHERE,
  moves: [TO_DELAWARE],
  most: ["ca-driver-licence", "ca-id", "ca-car", "us-tax-return", "ca-unemployment", "us-passport"],
  named: /\bcalifornia\b/iu,
  help: { police: "911", crisis: "us-crisis", violence: "us-violence" },
};
