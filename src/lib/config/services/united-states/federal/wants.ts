import type { WantWays } from "../../want-ways";

export const UNITED_STATES_WANTS: WantWays = {
  tax: { dealings: ["us-tax-return"] },
  passport: { dealings: ["us-passport"] },
  residence: { dealings: ["us-work-permit", "us-asylum"] },
  violence: { dealings: ["us-violence"] },
  talk: { dealings: ["us-crisis"] },
};
