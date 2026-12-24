/**
 * How the law of a Swiss canton is changed by those who may vote in it: read
 * in the canton's constitution as the Confederation publishes it (Fedlex, SR
 * 131.2xx). Zürich, Zug and Ticino so far; the city of Zürich's own routes are
 * in ./routes.ts.
 */
import type { LetterTemplate } from "@/lib/law/amend/letter";
import type { OfficialRoute } from "./route-types";

const READ = "2026-12-24";
const FEDLEX = "https://www.fedlex.admin.ch/eli/cc";
const ZH = {
  title: "Constitution of the Canton of Zürich (SR 131.211)",
  at: `${FEDLEX}/2006/14_fga/de`,
};
const ZG = {
  title: "Constitution of the Canton of Zug (SR 131.218)",
  at: `${FEDLEX}/1894/2_278_126_278_fga/de`,
};
const TI = {
  title: "Constitution of the Canton of Ticino (SR 131.229)",
  at: `${FEDLEX}/1998/5_5494_4818_4364_fga/it`,
};
const ZH_DE = "Verfassung des Kantons Zürich (SR 131.211)";
const ZG_DE = "Verfassung des Kantons Zug (SR 131.218)";
const TI_DE = "Verfassung des Kantons Tessin (SR 131.229)";
const TI_IT = "Costituzione della Repubblica e Cantone Ticino (RS 131.229)";
const TI_VOTERS = {
  en: "Citizens entitled to vote in the canton",
  de: "Stimmberechtigten des Kantons",
  it: "cittadini aventi diritto di voto nel Cantone",
};

const ZH_KANTONSRAT: LetterTemplate["addressees"][number] = {
  key: "kantonsrat",
  lines: ["Kantonsrat Zürich", "Parlamentsdienste", "Hirschengraben 40", "Postfach", "8090 Zürich"],
  source: { url: "https://www.kantonsrat.zh.ch/kontakt/", readOn: READ },
};

export const CANTON_ROUTES: readonly OfficialRoute[] = [
  {
    key: "zh-petition",
    authority: "zh",
    name: "Petition to the Kantonsrat",
    appliesTo: ["constitution", "statute", "ordinance", "decree", "regulation", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Every person",
    signatures: null,
    window: null,
    outcome:
      "The authorities must examine the petition and respond within six months; nobody may be put at a disadvantage for it (Federal Constitution, Art. 33).",
    source: {
      title: ZH.title,
      provision: "Art. 16",
      url: `${ZH.at}#art_16`,
      readOn: READ,
    },
    letter: {
      kind: "petition",
      lang: "de",
      addressees: [ZH_KANTONSRAT],
      opening:
        "Gestützt auf Art. 33 der Bundesverfassung und Art. 16 der Verfassung des Kantons Zürich reiche ich folgende Petition ein. Sie ersucht Sie, {act} wie folgt zu ändern.",
      request:
        "Ich bitte Sie, die Petition zu prüfen und innert sechs Monaten dazu Stellung zu nehmen (Art. 16 KV).",
    },
    text: {
      de: {
        name: "Petition an den Kantonsrat",
        whoMaySign: "jeder Person",
        outcome:
          "Die Behörden sind verpflichtet, die Petition zu prüfen und innert sechs Monaten dazu Stellung zu nehmen; niemandem dürfen daraus Nachteile erwachsen (Art. 33 BV).",
        sourceTitle: ZH_DE,
        provision: "Art. 16",
      },
    },
  },
  {
    key: "zh-popular-initiative",
    authority: "zh",
    name: "Cantonal popular initiative",
    appliesTo: ["constitution", "statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Swiss citizens aged 18 or over who live in the canton and may vote in federal matters",
    signatures: { count: 6000 },
    alsoRequired: [
      "The form is checked before signatures are collected; the time runs from the end of that check",
      "A title that does not mislead, one subject matter, and no conflict with higher law",
    ],
    window: { months: 6 },
    outcome:
      "If the Kantonsrat does not agree to it, the people vote on it, within 30 months of its being handed in, or 36 months where the Kantonsrat draws up a counter-proposal. A change to the constitution always goes to the vote.",
    source: {
      title: ZH.title,
      provision: "Art. 22 to 30 and Art. 32",
      url: `${ZH.at}#art_24`,
      readOn: READ,
    },
    text: {
      de: {
        name: "Kantonale Volksinitiative",
        whoMaySign:
          "Schweizerinnen und Schweizern ab 18 Jahren, die im Kanton wohnen und in eidgenössischen Angelegenheiten stimmberechtigt sind",
        alsoRequired: [
          "Die Form wird vor der Unterschriftensammlung geprüft; die Frist läuft ab Abschluss dieser Vorprüfung",
          "Ein Titel, der nicht irreführend ist, die Einheit der Materie und kein Verstoss gegen übergeordnetes Recht",
        ],
        outcome:
          "Stimmt der Kantonsrat nicht zu, entscheidet das Volk, innert 30 Monaten nach Einreichung oder innert 36 Monaten, wenn der Kantonsrat einen Gegenvorschlag ausarbeitet. Eine Verfassungsänderung kommt immer vor das Volk.",
        sourceTitle: ZH_DE,
        provision: "Art. 22 bis 30 und Art. 32",
      },
    },
  },
  {
    key: "zh-single-initiative",
    authority: "zh",
    name: "Cantonal individual initiative (Einzelinitiative)",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "One person entitled to vote in the canton, alone",
    signatures: null,
    window: null,
    outcome:
      "If 60 members of the Kantonsrat support it provisionally, it goes to the Regierungsrat for a report and a motion. Without that support, or without a majority in the Kantonsrat afterwards, it has failed.",
    source: {
      title: ZH.title,
      provision: "Art. 24 and Art. 31",
      url: `${ZH.at}#art_31`,
      readOn: READ,
    },
    letter: {
      kind: "single_initiative",
      lang: "de",
      addressees: [ZH_KANTONSRAT],
      opening:
        "Gestützt auf Art. 24 der Verfassung des Kantons Zürich reiche ich folgende Einzelinitiative ein. Sie verlangt, {act} wie folgt zu ändern.",
      request:
        "Ich ersuche den Kantonsrat, über die vorläufige Unterstützung der Einzelinitiative zu entscheiden (Art. 31 KV).",
      declaration: "Ich bestätige, dass ich im Kanton Zürich stimmberechtigt bin.",
    },
    text: {
      de: {
        name: "Kantonale Einzelinitiative",
        whoMaySign: "einer einzelnen stimmberechtigten Person",
        outcome:
          "Unterstützen 60 Mitglieder des Kantonsrates sie vorläufig, geht sie an den Regierungsrat zu Bericht und Antrag. Fehlt diese Unterstützung oder danach die Mehrheit im Kantonsrat, ist sie gescheitert.",
        sourceTitle: ZH_DE,
        provision: "Art. 24 und Art. 31",
      },
    },
  },
  {
    key: "zg-initiative",
    authority: "zg",
    name: "Cantonal popular initiative",
    appliesTo: ["constitution", "statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Swiss citizens aged 18 or over who are settled in the canton and entitled to vote",
    signatures: { count: 2000 },
    alsoRequired: [
      "One subject matter, and a clause that lets it be withdrawn",
      "The right to vote of those who signed is certified commune by commune",
    ],
    cannotChange: "Decisions that are for the Kantonsrat alone",
    window: null,
    outcome:
      "The Kantonsrat deals with it within one year, which it may extend by up to six months. If it does not agree, the people vote within six months.",
    source: {
      title: ZG.title,
      provision: "§ 27, § 35 and § 79",
      url: `${ZG.at}#art_35`,
      readOn: READ,
    },
    text: {
      de: {
        name: "Kantonale Volksinitiative",
        whoMaySign:
          "im Kanton niedergelassenen Stimmberechtigten ab 18 Jahren mit Schweizer Bürgerrecht",
        alsoRequired: [
          "Die Einheit der Materie und eine Rückzugsklausel",
          "Die Stimmberechtigung wird gemeindeweise amtlich ausgewiesen",
        ],
        cannotChange:
          "Beschlüsse, die ausschliesslich in die Zuständigkeit des Kantonsrates fallen",
        outcome:
          "Der Kantonsrat behandelt sie innert Jahresfrist, die er um längstens sechs Monate erstrecken kann. Entspricht er ihr nicht, stimmt das Volk innert sechs Monaten ab.",
        sourceTitle: ZG_DE,
        provision: "§ 27, § 35 und § 79",
      },
    },
  },
  {
    key: "zg-referendum",
    authority: "zg",
    name: "Referendum against a law the Kantonsrat has passed",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Swiss citizens aged 18 or over who are settled in the canton and entitled to vote",
    signatures: { count: 1500 },
    alsoRequired: ["The right to vote of those who signed is certified commune by commune"],
    window: { days: 60 },
    outcome:
      "The people vote on it within six months of the signatures being handed in. The 60 days run from the official publication of the decision.",
    source: { title: ZG.title, provision: "§ 27 and § 34", url: `${ZG.at}#art_34`, readOn: READ },
    text: {
      de: {
        name: "Referendum gegen ein vom Kantonsrat beschlossenes Gesetz",
        whoMaySign:
          "im Kanton niedergelassenen Stimmberechtigten ab 18 Jahren mit Schweizer Bürgerrecht",
        alsoRequired: ["Die Stimmberechtigung wird gemeindeweise amtlich ausgewiesen"],
        outcome:
          "Das Volk stimmt innert sechs Monaten nach Einreichung der Unterschriften ab. Die 60 Tage laufen ab der amtlichen Veröffentlichung des Beschlusses.",
        sourceTitle: ZG_DE,
        provision: "§ 27 und § 34",
      },
    },
  },
  {
    key: "ti-law-initiative",
    authority: "ti",
    name: "Cantonal popular initiative for a law",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: TI_VOTERS.en,
    alsoBy: "one fifth of the communes",
    signatures: { count: 7000 },
    window: { days: 100 },
    outcome:
      "The Gran Consiglio first examines whether it is admissible. If it does not accept the request, the people vote on it, at the latest two years after the result of the collection is published. The 100 days run from the publication of the request in the Foglio ufficiale.",
    source: {
      title: TI.title,
      provision: "Art. 37 to 41 and Art. 46",
      url: `${TI.at}#art_37`,
      readOn: READ,
    },
    text: {
      it: {
        name: "Iniziativa popolare legislativa",
        whoMaySign: TI_VOTERS.it,
        alsoBy: "un quinto dei Comuni",
        outcome:
          "Il Gran Consiglio ne esamina dapprima la ricevibilità. Se non accoglie la domanda, il progetto è sottoposto al voto popolare, al più tardi entro due anni dalla pubblicazione del risultato della raccolta. I 100 giorni decorrono dalla pubblicazione della domanda nel Foglio ufficiale.",
        sourceTitle: TI_IT,
        provision: "Art. 37–41 e art. 46",
      },
      de: {
        name: "Kantonale Gesetzesinitiative",
        whoMaySign: TI_VOTERS.de,
        alsoBy: "ein Fünftel der Gemeinden",
        outcome:
          "Der Grosse Rat prüft zuerst, ob sie zulässig ist. Nimmt er das Begehren nicht an, stimmt das Volk ab, spätestens zwei Jahre nach Veröffentlichung des Sammelergebnisses. Die 100 Tage laufen ab der Veröffentlichung des Begehrens im Foglio ufficiale.",
        sourceTitle: TI_DE,
        provision: "Art. 37 bis 41 und Art. 46",
      },
    },
  },
  {
    key: "ti-constitution-initiative",
    authority: "ti",
    name: "Popular initiative for a partial revision of the cantonal constitution",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: TI_VOTERS.en,
    signatures: { count: 10_000 },
    alsoRequired: ["Limited to one field; it may cover several provisions"],
    window: { days: 100 },
    outcome:
      "The people vote on it; the Gran Consiglio may set a counter-proposal beside it. The 100 days run from the publication of the request in the Foglio ufficiale.",
    source: { title: TI.title, provision: "Art. 85 to 87", url: `${TI.at}#art_85`, readOn: READ },
    text: {
      it: {
        name: "Iniziativa popolare per la revisione parziale della Costituzione",
        whoMaySign: TI_VOTERS.it,
        alsoRequired: ["Limitata a un campo normativo unitario; può comprendere più disposizioni"],
        outcome:
          "Il popolo vota; il Gran Consiglio può sottoporre un controprogetto. I 100 giorni decorrono dalla pubblicazione della domanda nel Foglio ufficiale.",
        sourceTitle: TI_IT,
        provision: "Art. 85–87",
      },
      de: {
        name: "Volksinitiative auf Teilrevision der Kantonsverfassung",
        whoMaySign: TI_VOTERS.de,
        alsoRequired: [
          "Auf ein einheitliches Sachgebiet beschränkt; sie kann mehrere Bestimmungen umfassen",
        ],
        outcome:
          "Das Volk stimmt darüber ab; der Grosse Rat kann einen Gegenvorschlag vorlegen. Die 100 Tage laufen ab der Veröffentlichung des Begehrens im Foglio ufficiale.",
        sourceTitle: TI_DE,
        provision: "Art. 85 bis 87",
      },
    },
  },
  {
    key: "ti-referendum",
    authority: "ti",
    name: "Referendum against a law the Gran Consiglio has passed",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: TI_VOTERS.en,
    alsoBy: "one fifth of the communes",
    signatures: { count: 7000 },
    window: { days: 60 },
    outcome:
      "The law is put to the vote of the people. The 60 days run from its publication in the Foglio ufficiale.",
    source: { title: TI.title, provision: "Art. 42", url: `${TI.at}#art_42`, readOn: READ },
    text: {
      it: {
        name: "Referendum contro una legge approvata dal Gran Consiglio",
        whoMaySign: TI_VOTERS.it,
        alsoBy: "un quinto dei Comuni",
        outcome:
          "La legge è sottoposta al voto popolare. I 60 giorni decorrono dalla pubblicazione nel Foglio ufficiale.",
        sourceTitle: TI_IT,
        provision: "Art. 42",
      },
      de: {
        name: "Referendum gegen ein vom Grossen Rat beschlossenes Gesetz",
        whoMaySign: TI_VOTERS.de,
        alsoBy: "ein Fünftel der Gemeinden",
        outcome:
          "Das Gesetz kommt vor das Volk. Die 60 Tage laufen ab der Veröffentlichung im Foglio ufficiale.",
        sourceTitle: TI_DE,
        provision: "Art. 42",
      },
    },
  },
];
