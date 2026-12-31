import type { Government } from "../../governments";
import { en, READ_ON } from "../dealing";
import { SAN_FRANCISCO_DEALINGS } from "./dealings";
import { SAN_FRANCISCO_HELPERS } from "./helpers";
import { SAN_FRANCISCO_WANTS } from "./wants";

export const SAN_FRANCISCO: Government = {
  id: "san-francisco",
  path: "united-states/california/san-francisco",
  // The atlas holds the states and only some counties: no page for the city yet.
  atlas: false,
  level: "city",
  within: "california",
  place: en("San Francisco"),
  name: en("City and County of San Francisco"),
  hint: en("City, state and country together"),
  processes: SAN_FRANCISCO_DEALINGS,
  wants: SAN_FRANCISCO_WANTS,
  helpers: SAN_FRANCISCO_HELPERS,
  helpReadOn: READ_ON,
  most: [
    "sf-city-id",
    "sf-certificates",
    "ca-driver-licence",
    "us-tax-return",
    "us-passport",
    "sf-bulky-waste",
    "sf-business-registration",
    "sf-medical",
  ],
  named: /\bsan francisco\b/iu,
  help: { police: "911", crisis: "us-crisis", violence: "us-violence" },
};
