/**
 * How a measure published by national statistical offices is declared (national-metrics.ts,
 * national-metrics-more.ts): what it covers and the definition any office's series is held to.
 */
import type { LocalizedText, MetricInput } from "./schema";

const GLOSSARY = "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:";

/** What a figure for one unit of a place's own division covers. */
export const ONE_UNIT: LocalizedText = {
  en: "One unit of a place's own division (a district, a city), as that place's statistical office draws it. Units of different places are not alike in size or in powers.",
  de: "Eine Einheit der eigenen Gliederung eines Ortes (ein Bezirk, eine Stadt), wie dessen Statistikamt sie abgrenzt. Einheiten verschiedener Orte sind weder in der Grösse noch in den Befugnissen gleich.",
  fr: "Une unité du découpage propre d'un lieu (un district, une ville), telle que son office statistique la délimite. Les unités de lieux différents ne sont comparables ni en taille ni en compétences.",
  it: "Un'unità della suddivisione propria di un luogo (un distretto, una città), come la delimita il suo ufficio di statistica. Le unità di luoghi diversi non sono simili né per dimensioni né per poteri.",
  ru: "Одна единица собственного деления места (район, город) в границах, которые проводит его статистическая служба. Единицы разных мест не сопоставимы ни по размеру, ни по полномочиям.",
};

const WHOLE_COUNTRY: LocalizedText = {
  en: "The whole country, every region included. It says nothing about how the figure differs inside it.",
  de: "Das ganze Land, alle Regionen eingeschlossen. Wie sich die Zahl innerhalb des Landes unterscheidet, sagt sie nicht.",
  fr: "Le pays entier, toutes régions comprises. Il ne dit rien des différences à l'intérieur du pays.",
  it: "L'intero paese, tutte le regioni comprese. Non dice nulla delle differenze al suo interno.",
  ru: "Вся страна, включая все регионы. О различиях внутри страны показатель ничего не говорит.",
};

export const national = (
  key: string,
  unit: MetricInput["unit"],
  plausible: { min: number; max: number },
  /** The page of Eurostat's glossary that defines it, or the standard that does and where. */
  term: string | { code: string; url: string },
  label: LocalizedText,
  definition: LocalizedText,
  scope: LocalizedText = WHOLE_COUNTRY,
): MetricInput => ({
  key,
  label,
  valueType: "number",
  unit,
  plausible,
  statistic: {
    definition,
    scope,
    series: {
      publisher: "National statistical offices",
      code: typeof term === "string" ? term.replaceAll("_", " ") : term.code,
      url: typeof term === "string" ? `${GLOSSARY}${term}` : term.url,
      read: "national",
    },
  },
});
