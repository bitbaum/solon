/**
 * Recorded from https://solon.orangecat.ch/api/v1/law/provisions on 2026-12-07: the real
 * held texts of OR 31 and SchKG 74. Version ids are placeholders (the public API does not
 * expose them).
 */
import type { ActRow, VersionRow } from "../cite";

export const OR_31_ACT: ActRow = {
  id: "75a0a640-b32c-4336-a670-fa4d3aa67826",
  authority: "ch",
  inForce: true,
  title:
    "Bundesgesetz betreffend die Ergänzung des Schweizerischen Zivilgesetzbuches (Fünfter Teil: Obligationenrecht)",
  number: "220",
  officialUrl: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de",
};

export const OR_31_ROW: VersionRow = {
  versionId: "fixture-version-or-de-2026-10-01",
  lang: "de",
  validFrom: "2026-10-01",
  validTo: null,
  dateBasis: "publisher",
  sourceUrl:
    "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/27/317_321_377/20261001/de/html/fedlex-data-admin-ch-eli-cc-27-317_321_377-20261001-de-html-3.html",
  pageContentSha256: "bbc1400bfb7e1fcd2a79b4efdfffca6b82b379da1da0d3ec1d030b88221370df",
  path: "art_31",
  heading: "Art. 31",
  text: "1 Wenn der durch Irrtum, Täuschung oder Furcht beeinflusste Teil binnen Jahresfrist weder dem anderen eröffnet, dass er den Vertrag nicht halte, noch eine schon erfolgte Leistung zurückfordert, so gilt der Vertrag als genehmigt.\n2 Die Frist beginnt in den Fällen des Irrtums und der Täuschung mit der Entdeckung, in den Fällen der Furcht mit deren Beseitigung.\n3 Die Genehmigung eines wegen Täuschung oder Furcht unverbindlichen Vertrages schliesst den Anspruch auf Schadenersatz nicht ohne weiteres aus.",
};

export const SCHKG_74_ACT: ActRow = {
  id: "80827409-4212-46e9-a26d-1bc562886106",
  authority: "ch",
  inForce: true,
  title: "Bundesgesetz über Schuldbetreibung und Konkurs",
  number: "281.1",
  officialUrl: "https://www.fedlex.admin.ch/eli/cc/11/529_488_529/de",
};

export const SCHKG_74_ROW: VersionRow = {
  versionId: "fixture-version-schkg-de-2026-01-01",
  lang: "de",
  validFrom: "2026-01-01",
  validTo: null,
  dateBasis: "publisher",
  sourceUrl:
    "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/11/529_488_529/20260101/de/html/fedlex-data-admin-ch-eli-cc-11-529_488_529-20260101-de-html-3.html",
  pageContentSha256: "d62c3c2b7702fc57663ce7ac92a91bfe1722dcd844baab666f62f1b0e52d111f",
  path: "art_74",
  heading: "Art. 74",
  text: "1 Will der Betriebene Rechtsvorschlag erheben, so hat er dies sofort dem Überbringer des Zahlungsbefehls oder innert zehn Tagen nach der Zustellung dem Betreibungsamt mündlich oder schriftlich zu erklären.\n2 Bestreitet der Betriebene die Forderung nur teilweise, so hat er den bestrittenen Betrag genau anzugeben; unterlässt er dies, so gilt die ganze Forderung als bestritten.\n3 Die Erklärung des Rechtsvorschlags ist dem Betriebenen auf Verlangen gebührenfrei zu bescheinigen.\nFassung gemäss Ziff. I des BG vom 16. Dez. 1994, in Kraft seit 1. Jan. 1997 (AS 1995 1227; BBl 1991 III 1).\nFassung gemäss Ziff. I des BG vom 16. Dez. 1994, in Kraft seit 1. Jan. 1997 (AS 1995 1227; BBl 1991 III 1).",
};
