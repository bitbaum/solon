/**
 * Using cannabis yourself, in three places side by side: what the statute says
 * (assessments on `personal.cannabis_use`, rules in assessments.ts) and, kept
 * apart, what police are reported to do about it (enforcement records). The two
 * are never merged: a coding reads the law, an enforcement record says who
 * counted what, when, and how far it bears on cannabis.
 */
import type { CuratedRecordInput } from "@/lib/statistics/records";

const READ = "2026-11-20";
const CODER = "Claude (an AI assistant), 2026-11-20";
const ev = (publisher: string, url: string, expect: string[]) => ({
  publisher,
  url,
  read: READ,
  expect,
});
const pdf = (publisher: string, url: string) => ({
  publisher,
  url,
  read: READ,
  expect: [],
  unchecked: true as const,
});

const BETMG = { authority: "ch", scheme: "systematic_number", value: "812.121" };
const OBV = { authority: "ch", scheme: "systematic_number", value: "314.11" };
const BMG = { authority: "li", scheme: "systematic_number", value: "812.120" };
const LOI_890 = {
  authority: "mc",
  scheme: "official_url",
  value: "https://legimonaco.mc/tnc/loi/1970/07-01-890/",
};

const BETMG_TEXT = ev(
  "Fedlex: Bundesgesetz über die Betäubungsmittel und die psychotropen Stoffe (BetmG, SR 812.121), the version in force from 2023-09-01, as read",
  "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/1952/241_241_245/20230901/de/html/fedlex-data-admin-ch-eli-cc-1952-241_241_245-20230901-de-html-14.html",
  [
    // The publisher sets a footnote number between "Busse" and "bestraft".
    "Wer unbefugt Betäubungsmittel vorsätzlich konsumiert oder wer zum eigenen Konsum eine Widerhandlung im Sinne von Artikel 19 begeht, wird mit Busse",
    "10 Gramm eines Betäubungsmittels des Wirkungstyps Cannabis gelten als geringfügige Menge.",
  ],
);
const OBV_TEXT = ev(
  "Fedlex: Ordnungsbussenverordnung (OBV, SR 314.11), the version in force from 2026-08-01, Annex 1, as read",
  "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2019/93/20260801/de/html/fedlex-data-admin-ch-eli-cc-2019-93-20260801-de-html-2.html",
  ["Unbefugter vorsätzlicher Konsum von Betäubungsmitteln des Wirkungstyps Cannabis"],
);
const BMG_TEXT = ev(
  "gesetze.li: Gesetz über die Betäubungsmittel und die psychotropen Stoffe (BMG, LR 812.120), consolidated text as read",
  "https://www.gesetze.li/konso/html/1983038000",
  [
    "wegen Übertretung mit Busse bis zu 50 000 Franken, im Nichteinbringlichkeitsfalle bis zu sechs Monaten Freiheitsstrafe bestraft",
    "In leichten Fällen kann von einer Strafe abgesehen werden.",
    "Betäubungsmittel des Wirkungstyps Cannabis mit einem durchschnittlichen Gesamt-THC-Gehalt von mindestens 1 %",
  ],
);
const LOI_890_TEXT = ev(
  "Legimonaco: Loi n° 890 du 1er juillet 1970 sur les stupéfiants, consolidated text as read",
  "https://legimonaco.mc/tnc/loi/1970/07-01-890/",
  [
    "Seront punis d'un emprisonnement de six mois à trois ans et de l'amende prévue au chiffre 2 de l' article 26 du Code pénal , ou de l'une de ces deux peines seulement, ceux qui auront, illicitement, fait usage de stupéfiants ou les auront détenus aux fins d'usage personnel.",
    "ceux qui auront usé en réunion de stupéfiants",
  ],
);
const CODE_PENAL_26 = ev(
  "Legimonaco: Code pénal, Article 26, as read",
  "https://legimonaco.mc/code/code-penal/",
  ["chiffre 2 : de 2 250 à 9 000 euros"],
);

export const CANNABIS_ASSESSMENTS: readonly CuratedRecordInput[] = [
  {
    key: "assessment:ch:personal.cannabis_use",
    kind: "assessment",
    metric: null,
    body: {
      place: { scheme: "iso_3166_1", value: "CH" },
      rubric: "personal.cannabis_use",
      rubricVersion: 1,
      value: 1,
      validFrom: "2023-09-01",
      validTo: null,
      method: "coded",
      confidence: "high",
      confidenceNote: {
        en: "Two short articles of the federal Narcotics Act state the fine and the exempt amount; the fixed fine is a line of the federal ordinance.",
      },
      reading: {
        en: "Federal law, the same in every canton and commune. Using cannabis is punished with a fine (Art. 19a), CHF 100 on the spot under the fixed-fine ordinance (item 8001), and preparing up to 10 grams for one's own use is not punishable (Art. 19b). A fine with a small amount exempt by law: point 1. Selling and growing stay forbidden outside medical use and the trials Art. 8a allows.",
      },
      provisions: [
        { act: BETMG, provision: "art_19_a", label: "BetmG Art. 19a" },
        { act: BETMG, provision: "art_19_b", label: "BetmG Art. 19b" },
        { act: OBV, provision: null, label: "OBV Annex 1, item 8001" },
      ],
      quotes: [
        {
          text: "Wer unbefugt Betäubungsmittel vorsätzlich konsumiert oder wer zum eigenen Konsum eine Widerhandlung im Sinne von Artikel 19 begeht, wird mit Busse bestraft.",
          lang: "de",
          translation: {
            en: "Whoever, without authority, intentionally uses narcotics or commits an offence under Article 19 for their own use is punished with a fine.",
          },
          evidence: [BETMG_TEXT],
        },
        {
          text: "10 Gramm eines Betäubungsmittels des Wirkungstyps Cannabis gelten als geringfügige Menge.",
          lang: "de",
          translation: {
            en: "10 grams of a narcotic of the cannabis type count as a small amount.",
          },
          evidence: [BETMG_TEXT],
        },
        {
          text: "8001. Unbefugter vorsätzlicher Konsum von Betäubungsmitteln des Wirkungstyps Cannabis (Art. 19 a Ziff. 1 BetmG) 100",
          lang: "de",
          translation: {
            en: "8001. Intentional use of narcotics of the cannabis type without authority (Art. 19a(1) BetmG): CHF 100",
          },
          evidence: [OBV_TEXT],
        },
      ],
      open: {
        en: "Art. 19b speaks of 'preparing' a small amount; whether merely holding it is covered was decided by the Federal Supreme Court, whose ruling was not read here.",
      },
      codedBy: CODER,
      reviewedBy: [],
      evidence: [BETMG_TEXT, OBV_TEXT],
    },
  },
  {
    key: "assessment:li:personal.cannabis_use",
    kind: "assessment",
    metric: null,
    body: {
      place: { scheme: "iso_3166_1", value: "LI" },
      rubric: "personal.cannabis_use",
      rubricVersion: 1,
      value: 2,
      validFrom: "2026-10-23",
      validTo: null,
      method: "coded",
      confidence: "high",
      confidenceNote: {
        en: "One article of the Narcotics Act sets the penalty for using and for holding for one's own use.",
      },
      reading: {
        en: "Liechtenstein's own Narcotics Act, the same in every commune. Using, or holding for one's own use, is a minor offence (Übertretung) punished by the national court with a fine of up to CHF 50,000; prison of up to six months only if the fine cannot be collected. A court may waive the penalty in minor cases, but no amount is exempt by law: point 2. Cannabis below 1 % THC is not a forbidden narcotic (Art. 6).",
      },
      provisions: [
        { act: BMG, provision: "art_21", label: "BMG Art. 21" },
        { act: BMG, provision: "art_6", label: "BMG Art. 6" },
      ],
      quotes: [
        {
          text: "1) Wer unbefugt Betäubungsmittel vorsätzlich konsumiert oder wer zum eigenen Konsum eine Widerhandlung im Sinne von Art. 20 begeht, wird vom Landgericht wegen Übertretung mit Busse bis zu 50 000 Franken, im Nichteinbringlichkeitsfalle bis zu sechs Monaten Freiheitsstrafe bestraft.\n2) In leichten Fällen kann von einer Strafe abgesehen werden.",
          lang: "de",
          translation: {
            en: "1) Whoever, without authority, intentionally uses narcotics or commits an offence under Art. 20 for their own use is punished by the national court for a minor offence with a fine of up to 50,000 francs, or up to six months' imprisonment if the fine cannot be collected.\n2) In minor cases the penalty may be waived.",
          },
          evidence: [BMG_TEXT],
        },
      ],
      open: {
        en: "How often the court waives the penalty in minor cases is a question of practice, not of the text.",
      },
      codedBy: CODER,
      reviewedBy: [],
      evidence: [BMG_TEXT],
    },
  },
  {
    key: "assessment:mc:personal.cannabis_use",
    kind: "assessment",
    metric: null,
    body: {
      place: { scheme: "iso_3166_1", value: "MC" },
      rubric: "personal.cannabis_use",
      rubricVersion: 1,
      value: 3,
      validFrom: "1992-12-23",
      validTo: null,
      method: "coded",
      confidence: "medium",
      confidenceNote: {
        en: "The law on narcotics states the penalty for use plainly. It covers whatever a ministerial order lists as a narcotic; that list was not read, so cannabis being on it is taken from the law's general reach, not from the list itself.",
      },
      reading: {
        en: "Using narcotics, or holding them for one's own use, is punished with six months to three years in prison and a fine of EUR 2,250 to 9,000, or either of them (Art. 5 with Code pénal Art. 26). Prison is possible: point 3. Using in company is punished as trafficking, five to ten years (Art. 2).",
      },
      provisions: [
        { act: LOI_890, provision: "art_5", label: "Loi n° 890, art. 5" },
        { act: LOI_890, provision: "art_2", label: "Loi n° 890, art. 2" },
      ],
      quotes: [
        {
          text: "Seront punis d'un emprisonnement de six mois à trois ans et de l'amende prévue au chiffre 2 de l'article 26 du Code pénal, ou de l'une de ces deux peines seulement, ceux qui auront, illicitement, fait usage de stupéfiants ou les auront détenus aux fins d'usage personnel.",
          lang: "fr",
          translation: {
            en: "Those who have unlawfully used narcotics or held them for personal use shall be punished with six months to three years' imprisonment and the fine of Article 26, item 2, of the Penal Code, or with one of these two penalties only.",
          },
          evidence: [LOI_890_TEXT],
        },
        {
          text: "chiffre 2 : de 2 250 à 9 000 euros",
          lang: "fr",
          translation: { en: "item 2: from 2,250 to 9,000 euros" },
          evidence: [CODE_PENAL_26],
        },
        {
          text: "Seront punis des mêmes peines : - ceux qui auront usé en réunion de stupéfiants",
          lang: "fr",
          translation: {
            en: "The same penalties [five to ten years] apply to those who have used narcotics in company",
          },
          evidence: [LOI_890_TEXT],
        },
      ],
      open: {
        en: "Solon's law register does not hold Monaco's law yet, so the articles link to Legimonaco. The ministerial order listing narcotics was not read.",
      },
      codedBy: CODER,
      reviewedBy: [],
      evidence: [LOI_890_TEXT, CODE_PENAL_26],
    },
  },
];

const ZH_FINES = ev(
  "Stadtpolizei Zürich, Open Data Zürich: Anzahl Ordnungsbussen nach dem Betäubungsmittelgesetz in der Stadt Zürich (CSV), as read",
  "https://data.stadt-zuerich.ch/dataset/sid_stapo_sicherheitsbericht_ordnungsbussen_betmg_od1011/download/RCH101OD1011.csv",
  [
    '2019,"Ordnungsbussen Cannabis",1,190',
    '2024,"Ordnungsbussen Cannabis",1,28',
    '2025,"Ordnungsbussen Cannabis",1,29',
  ],
);
const ZH_PKS = ev(
  "Kanton Zürich, Kantonspolizei: Kriminalstatistik, Straftaten (reporting year 2025), as read",
  "https://www.zh.ch/de/sicherheit-justiz/delikte-praevention/kriminalstatistik/straftaten.html",
  [
    "überwiegen die Übertretungen, die in der Regel mit dem Konsum von Betäubungsmitteln im Zusammenhang stehen",
    "tendenziell rückläufig und nahmen 2025 nochmals ab",
  ],
);
const ZURICAN = ev(
  "Bundesamt für Gesundheit (BAG): ZüriCan – Stadt Zürich, pilot trial page, as read",
  "https://www.bag.admin.ch/de/zuerican-stadt-zuerich",
  [
    "März 2023 bis Oktober 2026",
    "Social Clubs, in denen Konsumierende Cannabis kaufen und gemeinsam konsumieren können",
  ],
);
const LI_POLICE = pdf(
  "Landespolizei des Fürstentums Liechtenstein: Jahresbericht 2024 (PDF)",
  "https://landespolizei.li/download_file/view/1617/1",
);
const MC_TRIBUNE = ev(
  "Monaco Tribune, 28 January 2025: the Sûreté Publique's review of 2024, as read",
  "https://www.monaco-tribune.com/2025/01/cambriolages-delinquance-vols-stupefiants-la-surete-publique-de-monaco-tire-le-bilan-2024-et-annonce-les-nouveaux-projets-pour-2025/",
  ["132 à 166"],
);
const MC_SLIDES = pdf(
  "Direction de la Sûreté Publique, slides of the Cérémonie des vœux, 28 January 2025 (PDF, hosted by a third party)",
  "https://montecarloliving.com/wp-content/uploads/2025/01/Ceremonie-des-VSux-de-la-Direction-de-la-Surete-Publique.pdf",
);

export const CANNABIS_ENFORCEMENT: readonly CuratedRecordInput[] = [
  {
    key: "enforcement:ch-zh-city:cannabis-fixed-fines",
    kind: "enforcement",
    metric: null,
    body: {
      place: { scheme: "bfs_municipality", value: "261" },
      act: OBV,
      provision: null,
      from: "2019-01-01",
      to: "2025-12-31",
      form: "practice",
      summary: {
        en: "The city police of Zürich issued 190 on-the-spot fines for using cannabis in 2019, 28 in 2024 and 29 in 2025.",
      },
      statedBy: "Stadtpolizei Zürich",
      confidence: "high",
      confidenceNote: {
        en: "Official and about cannabis alone, but it counts only the city police's fixed fines: cases reported to the prosecutor instead, and the cantonal police, are not in it.",
      },
      evidence: [ZH_FINES],
    },
  },
  {
    key: "enforcement:ch-zh:narcotics-consumption-trend",
    kind: "enforcement",
    metric: null,
    body: {
      place: { scheme: "bfs_canton", value: "1" },
      act: BETMG,
      provision: "art_19_a",
      from: "2025-01-01",
      to: "2025-12-31",
      form: "practice",
      summary: {
        en: "Most offences against the Narcotics Act recorded in the canton are minor ones linked to using; they have been falling for several years and fell again in 2025.",
      },
      statedBy: "Kantonspolizei Zürich",
      confidence: "medium",
      confidenceNote: {
        en: "Official, but about every narcotic, not cannabis alone, and the page gives the direction without a number.",
      },
      evidence: [ZH_PKS],
    },
  },
  {
    key: "enforcement:ch-zh-city:zurican-trial",
    kind: "enforcement",
    metric: null,
    body: {
      place: { scheme: "bfs_municipality", value: "261" },
      act: BETMG,
      provision: "art_8_a",
      from: "2023-03-01",
      to: "2026-10-31",
      form: "practice",
      summary: {
        en: "Under a federally authorised trial that ran from March 2023 to October 2026, enrolled adults who already used cannabis could buy it legally in the city, at pharmacies, the city's drug information centre and social clubs.",
      },
      statedBy: "Bundesamt für Gesundheit (BAG)",
      confidence: "high",
      confidenceNote: {
        en: "The federal health office describes its own authorisation. It applied to enrolled participants only, not to every resident, and its stated end has passed.",
      },
      evidence: [ZURICAN],
    },
  },
  {
    key: "enforcement:li:narcotics-reports-2024",
    kind: "enforcement",
    metric: null,
    body: {
      place: { scheme: "iso_3166_1", value: "LI" },
      act: BMG,
      provision: "art_21",
      from: "2024-01-01",
      to: "2024-12-31",
      form: "practice",
      summary: {
        en: "The national police recorded 404 offences against the Narcotics Act in 2024 (762 in 2023); 350 of the reports were for using drugs oneself.",
      },
      statedBy: "Landespolizei des Fürstentums Liechtenstein",
      confidence: "medium",
      confidenceNote: {
        en: "Official and measured, but it counts every drug, not cannabis alone; the report does not name cannabis. A report is a referral to the prosecutor, not a fine or a conviction.",
      },
      evidence: [LI_POLICE],
    },
  },
  {
    key: "enforcement:mc:narcotics-offences-2024",
    kind: "enforcement",
    metric: null,
    body: {
      place: { scheme: "iso_3166_1", value: "MC" },
      act: LOI_890,
      provision: null,
      from: "2024-01-01",
      to: "2024-12-31",
      form: "practice",
      summary: {
        en: "The public security directorate recorded 166 offences against the narcotics law in 2024, up from 132 in 2023. No split by drug, or between using and dealing, was found.",
      },
      statedBy: "Direction de la Sûreté Publique, Monaco",
      confidence: "low",
      confidenceNote: {
        en: "Every narcotics offence counted together, dealing included, from the directorate's slides as reported in the press; nothing says how many concern using cannabis.",
      },
      evidence: [MC_TRIBUNE, MC_SLIDES],
    },
  },
];
