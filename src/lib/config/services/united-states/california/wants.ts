import type { WantWays } from "../../want-ways";

export const CALIFORNIA_WANTS: WantWays = {
  landlord: { dealings: ["ca-deposit"] },
  tradesperson: { dealings: ["ca-contractor"] },
  "job-lost": { dealings: ["ca-unemployment"] },
  wages: { dealings: ["ca-wage-claim"] },
  start: { dealings: ["ca-company"] },
  staff: { dealings: ["ca-employer"] },
  record: { dealings: ["ca-record"] },
  car: { dealings: ["ca-car"] },
  licence: { dealings: ["ca-driver-licence"] },
};
