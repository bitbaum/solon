/**
 * Who runs the City of Zürich: its departments, who heads each, and the
 * offices under it, as the city lists them on stadt-zuerich.ch (read on
 * 2026-12-01: the overview at /de/politik-und-verwaltung/stadtverwaltung.html,
 * each department's own page for its head and offices). The start of a map of
 * every public body by what it does for people (owner, 2026-12-01).
 */
import type { TaskText } from "./types";

export interface PublicUnit {
  name: string;
  url: string;
}

export interface PublicDepartment {
  id: string;
  name: string;
  /** What it does, as the city's overview says it. */
  summary: TaskText;
  /** Who heads it, as its page says, in German. */
  head: string | null;
  url: string;
  units: readonly PublicUnit[];
}

export interface PlaceAdministration {
  path: string;
  readOn: string;
  /** The page listing the departments. */
  source: string;
  departments: readonly PublicDepartment[];
}

export const ZURICH_CITY_ADMINISTRATION: PlaceAdministration = {
  path: "switzerland/zurich/bezirk-zurich/zurich",
  readOn: "2026-12-01",
  source: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung.html",
  departments: [
    {
      id: "prd",
      name: "Präsidialdepartement",
      summary: {
        en: "Services for the people of Z\u00fcrich across the board",
        de: "Umfassende Dienstleistungen für die Menschen in Zürich",
      },
      head: "Vorsteher des Departements ist Stadtpräsident Raphael Golta.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd.html",
      units: [
        {
          name: "Bevölkerungsamt",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/bva.html",
        },
        {
          name: "Statistik Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/ssz.html",
        },
        {
          name: "Stadtarchiv",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/sar.html",
        },
        {
          name: "Museum Rietberg",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/mrz.html",
        },
        {
          name: "Kultur",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/ktr.html",
        },
        {
          name: "Stadtentwicklung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/stez.html",
        },
        {
          name: "Fachstelle für Gleichstellung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/zfg.html",
        },
        {
          name: "Projektstab Stadtrat",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/pss.html",
        },
        {
          name: "Delegierter Wohnen des Stadtrats",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/prd/dewo.html",
        },
      ],
    },
    {
      id: "fd",
      name: "Finanzdepartement",
      summary: {
        en: "Budget, taxes, property, IT and human resources",
        de: "Verantwortlich für Budget, Steuern, Liegenschaften, IT und HR",
      },
      head: "Vorsteher des Departements ist Stadtrat Daniel Leupi.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd.html",
      units: [
        {
          name: "Finanzverwaltung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/fvw.html",
        },
        {
          name: "Liegenschaften Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/lsz.html",
        },
        {
          name: "Steueramt",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/sst.html",
        },
        {
          name: "Human Resources Management",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/hrz.html",
        },
        {
          name: "Organisation und Informatik",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/fd/oiz.html",
        },
      ],
    },
    {
      id: "sid",
      name: "Sicherheitsdepartement",
      summary: {
        en: "Safety and order in the city",
        de: "Sorgt für Sicherheit und Ordnung auf dem Stadtgebiet",
      },
      head: "Vorsteherin des Departements ist Stadträtin Karin Rykart.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sid.html",
      units: [
        {
          name: "Stadtpolizei",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sid/stapo.html",
        },
        {
          name: "Schutz & Rettung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sid/srz.html",
        },
        {
          name: "Dienstabteilung Verkehr",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sid/dav.html",
        },
      ],
    },
    {
      id: "gud",
      name: "Gesundheits- und Umweltdepartement",
      summary: {
        en: "Health, the environment and old age",
        de: "Engagiert für Gesundheit, Umwelt und Themen rund ums Alter",
      },
      head: "Vorsteher des Departements ist Stadtrat Andreas Hauri.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/gud.html",
      units: [
        {
          name: "Stadtspital Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/gud/stz.html",
        },
        {
          name: "Gesundheitszentren für das Alter",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/gud/gfa.html",
        },
        {
          name: "Städtische Gesundheitsdienste",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/gud/sgd.html",
        },
        {
          name: "Umwelt- und Gesundheitsschutz",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/gud/ugz.html",
        },
      ],
    },
    {
      id: "ted",
      name: "Tiefbau- und Entsorgungsdepartement",
      summary: {
        en: "Upkeep and development of public space",
        de: "Pflege und Entwicklung des öffentlichen Raums",
      },
      head: "Vorsteherin des Departements ist Stadträtin Simone Brander.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ted.html",
      units: [
        {
          name: "Tiefbauamt",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ted/taz.html",
        },
        {
          name: "Entsorgung + Recycling Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ted/erz.html",
        },
        {
          name: "Geomatik + Vermessung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ted/geoz.html",
        },
        {
          name: "Grün Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ted/gsz.html",
        },
      ],
    },
    {
      id: "hbd",
      name: "Hochbaudepartement",
      summary: {
        en: "Shapes how the city is built",
        de: "Gestaltet die räumliche Entwicklung in Zürich",
      },
      head: "Vorsteher des Departements ist Stadtrat Tobias Langenegger.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/hbd.html",
      units: [
        {
          name: "Amt für Städtebau",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/hbd/afs.html",
        },
        {
          name: "Amt für Hochbauten",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/hbd/ahb.html",
        },
        {
          name: "Immobilien Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/hbd/immo.html",
        },
        {
          name: "Amt für Baubewilligungen",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/hbd/afb.html",
        },
      ],
    },
    {
      id: "dib",
      name: "Departement der Industriellen Betriebe",
      summary: {
        en: "Energy, public transport and water",
        de: "Nachhaltige Transformation von Energie, ÖV und Wasser",
      },
      head: "Vorsteher des Departements ist Stadtrat Michael Baumer.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/dib.html",
      units: [
        {
          name: "Wasserversorgung",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/dib/wvz.html",
        },
        {
          name: "Elektrizitätswerk der Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/dib/ewz.html",
        },
        {
          name: "Verkehrsbetriebe Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/dib/vbz.html",
        },
        {
          name: "Energiebeauftragte der Stadt Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/dib/eb.html",
        },
      ],
    },
    {
      id: "ssd",
      name: "Schul- und Sportdepartement",
      summary: {
        en: "Schools, sport, health and music",
        de: "Fördert Bildung, Sport, Gesundheit und Musik",
      },
      head: "Vorsteher des Departements ist Stadtrat Balthasar Glättli.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd.html",
      units: [
        {
          name: "Schulamt",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/sam.html",
        },
        {
          name: "Schulgesundheitsdienste",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/sg.html",
        },
        {
          name: "Sportamt",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/spa.html",
        },
        {
          name: "Fachschule Viventa",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/fsv.html",
        },
        {
          name: "Musikschule Konservatorium Zürich",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/mkz.html",
        },
        {
          name: "Fachstelle für Gewaltprävention",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/ffg.html",
        },
        {
          name: "Sonderpädagogik",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/ssd/sop.html",
        },
      ],
    },
    {
      id: "sd",
      name: "Sozialdepartement",
      summary: {
        en: "Support for people in many situations",
        de: "Unterstützt Menschen in verschiedenen Lebenslagen",
      },
      head: "Vorsteherin des Departements ist Stadträtin Céline Widmer.",
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd.html",
      units: [
        {
          name: "Support Sozialdepartement",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd/sds.html",
        },
        {
          name: "Laufbahnzentrum",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd/lbz.html",
        },
        {
          name: "Soziale Einrichtungen und Betriebe",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd/seb.html",
        },
        {
          name: "Amt für Zusatzleistungen zur AHV/IV",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd/azl.html",
        },
        {
          name: "Soziale Dienste",
          url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/sd/sod.html",
        },
      ],
    },
    {
      id: "skz",
      name: "Stadtkanzlei",
      summary: {
        en: "The administrative hub of the city council and administration",
        de: "Administrative Drehscheibe für Stadtrat und Verwaltung",
      },
      head: null,
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/skz.html",
      units: [],
    },
    {
      id: "rk",
      name: "Abteilung Rechtskonsulent",
      summary: { en: "The city council's legal staff", de: "Rechtliche Stabsstelle des Stadtrats" },
      head: null,
      url: "https://www.stadt-zuerich.ch/de/politik-und-verwaltung/stadtverwaltung/rk.html",
      units: [],
    },
  ],
};
