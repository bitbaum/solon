import type { CountryPackInput } from "../schema";
import { argentina } from "./argentina";
import { austria } from "./austria";
import { belarus } from "./belarus";
import { belgium } from "./belgium";
import { brazil } from "./brazil";
import { chile } from "./chile";
import { estonia } from "./estonia";
import { israel } from "./israel";
import { italy } from "./italy";
import { latvia } from "./latvia";
import { liechtenstein } from "./liechtenstein";
import { lithuania } from "./lithuania";
import { netherlands } from "./netherlands";
import { northKorea } from "./north_korea";
import { russia } from "./russia";
import { singapore } from "./singapore";
import { southKorea } from "./south_korea";
import { southOssetia } from "./south_ossetia";
import { switzerland } from "./switzerland";
import { ukraine } from "./ukraine";
import { unitedStates } from "./united_states";
import { worldPack } from "./world";

/**
 * Every country pack, one module per country (`<key>.ts` beside this file).
 * The engine is proven against a made-up country that lives only in tests
 * (src/lib/places/__tests__/fixtures); a real pack is data like it.
 */
const DEPTH: readonly CountryPackInput[] = [
  switzerland,
  liechtenstein,
  estonia,
  unitedStates,
  southOssetia,
  israel,
  ukraine,
  russia,
  belarus,
  latvia,
  lithuania,
  southKorea,
  northKorea,
  singapore,
  netherlands,
  belgium,
  brazil,
  argentina,
  chile,
  italy,
  austria,
];

export const COUNTRY_PACKS: readonly CountryPackInput[] = [
  ...DEPTH,
  // Every other country, as a nation and its ISO 3166-2 subdivisions (the countries above are
  // not in its data files; scripts/places-world-*.ts leave them out).
  worldPack(),
];
