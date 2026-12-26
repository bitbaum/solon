/** The shape every dealing has, and the addresses Zürich's are read from. */
export * from "../../process";

const CITY = "https://www.stadt-zuerich.ch/de";
export { CITY as CITY_PAGES };
export const LIFE = `${CITY}/lebenslagen`;
export const RESIDENTS = `${LIFE}/einwohner-services`;
export const SUPPORT = `${LIFE}/unterstuetzung-und-beratung/finanzielle-unterstuetzung`;
export const PERMITS = `${CITY}/stadtleben/veranstaltungen-und-bewilligungen`;
export const BUILDING = `${CITY}/planen-und-bauen/baubewilligungen/bewilligungsprozess`;
export const SCHOOL = `${CITY}/bildung/volksschule`;
export const CANTON = "https://www.zh.ch/de";
export const SVA = "https://svazurich.ch/ihr-anliegen/privatpersonen";
export const TENANCY = "https://www.gerichte-zh.ch/de/themen/miete/formulare";

export const CIVIL_REGISTRY = "Zivilstandsamt der Stadt Zürich";
export const SVA_SLUG = "sozialversicherungsanstalt-des-kantons-zuerich-sva-zuerich";
