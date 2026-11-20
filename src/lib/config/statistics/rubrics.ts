/**
 * The rubrics legal features are coded on (src/lib/statistics/assessments.ts).
 * Changing a point's meaning is a new version, never an edit: codings name the
 * version they used, and a coding on an old version is refused until it is read
 * again on the new one.
 */
import { defineRubrics } from "@/lib/statistics/assessments";

const AUTHOR =
  "Solon's configuration (version 1, 2026-11-09), written for the compulsion and exit dimensions.";

const CANNABIS_AUTHOR =
  "Solon's configuration (version 1, 2026-11-20), written for the personal use of cannabis.";

export const RUBRICS = defineRubrics([
  {
    key: "compulsion.military_service",
    version: 1,
    label: { en: "Compulsory military or replacement service" },
    question: {
      en: "Does the law compel a person to serve in the armed forces or in a replacement service?",
    },
    scale: [
      {
        value: 0,
        label: { en: "No duty" },
        definition: {
          en: "The law requires neither service nor registration for service. Volunteers may serve.",
        },
      },
      {
        value: 1,
        label: { en: "Registration and liability" },
        definition: {
          en: "The law requires some people to register for possible service and makes them liable for it, but does not itself set a standing duty to serve now: whether anyone is called up depends on a further decision.",
        },
      },
      {
        value: 2,
        label: { en: "Service, with a civilian alternative" },
        definition: {
          en: "The law sets a standing duty to serve on some people (by sex, age or citizenship) and provides a civilian or non-military replacement service for those who refuse on grounds of conscience or otherwise.",
        },
      },
      {
        value: 3,
        label: { en: "Service, no alternative" },
        definition: {
          en: "The law sets a standing duty to serve on some people and provides no civilian alternative for those who refuse.",
        },
      },
    ],
    edgeCases: [
      {
        en: "A duty that falls on one sex only is coded by what it requires of the people it covers; the sex it covers is stated in the reading, not scored.",
      },
      {
        en: "A levy or fee in place of service is part of the alternative's cost and is stated in the reading; it does not change the point.",
      },
      {
        en: "A statute that makes registrants liable for service without saying whether induction is currently authorised is coded 1 with medium confidence, and the reading says what it leaves open.",
      },
    ],
    author: AUTHOR,
  },
  {
    key: "compulsion.health_insurance",
    version: 1,
    label: { en: "Compulsory health insurance" },
    question: {
      en: "Does the law compel a person to be covered by health insurance, and with what choice?",
    },
    scale: [
      {
        value: 0,
        label: { en: "No duty" },
        definition: { en: "The law does not require a person to be covered by health insurance." },
      },
      {
        value: 1,
        label: { en: "Duty without a payment" },
        definition: {
          en: "The law states a duty to be covered, but the payment or other consequence for not being covered is zero, so nothing enforces it.",
        },
      },
      {
        value: 2,
        label: { en: "Duty, with a choice of insurer" },
        definition: {
          en: "The law requires every resident to be insured and lets each person choose among insurers, and to change insurer.",
        },
      },
      {
        value: 3,
        label: { en: "Duty, one insurer" },
        definition: {
          en: "The law requires every resident to be covered and assigns them to one public insurer, with no choice of insurer.",
        },
      },
    ],
    edgeCases: [
      {
        en: "Coverage that follows automatically from paying a tax, with no separate act of insuring, is not coded here until a reader has decided which point it is; the place is left uncoded and the reason stated.",
      },
      {
        en: "A duty that the law states but that carries a payment of zero is coded 1, and the reading says what the payment is.",
      },
    ],
    author: AUTHOR,
  },
  {
    key: "exit.renounce_citizenship",
    version: 1,
    label: { en: "Giving up citizenship" },
    question: {
      en: "Can a citizen give up their citizenship, and on what conditions?",
    },
    scale: [
      {
        value: 0,
        label: { en: "By declaration" },
        definition: {
          en: "A citizen who holds or will acquire another citizenship may give theirs up by their own declaration, with no further condition in the law.",
        },
      },
      {
        value: 1,
        label: { en: "On stated conditions" },
        definition: {
          en: "A citizen may give it up only on further conditions the law states (living abroad, making the declaration abroad, a fee), and once they are met the law does not leave the outcome to an authority's discretion.",
        },
      },
      {
        value: 2,
        label: { en: "At an authority's discretion" },
        definition: {
          en: "Release is decided by an authority that the law allows to refuse it on grounds beyond avoiding statelessness (unfulfilled duties to the state, the state's interests).",
        },
      },
      {
        value: 3,
        label: { en: "No way out" },
        definition: { en: "The law provides no way for a citizen to give up their citizenship." },
      },
    ],
    edgeCases: [
      {
        en: "A refusal that only prevents statelessness does not count as discretion: international law expects it, and every point allows it.",
      },
      {
        en: "Losing citizenship as a penalty (deprivation) is a different feature and is not coded here.",
      },
      {
        en: "Where the law offers two ways out, the coding takes the one least burdened, and the reading names both.",
      },
    ],
    author: AUTHOR,
  },
  {
    key: "exit.departure_tax",
    version: 1,
    label: { en: "Tax on leaving" },
    question: {
      en: "Does the law tax a person because they give up their citizenship or their residence?",
    },
    scale: [
      {
        value: 0,
        label: { en: "No tax on leaving" },
        definition: {
          en: "The tax law sets no tax triggered by giving up citizenship or residence.",
        },
      },
      {
        value: 1,
        label: { en: "On some assets" },
        definition: {
          en: "Some assets (for example large shareholdings) are treated as sold when a person leaves, and the gain is taxed.",
        },
      },
      {
        value: 2,
        label: { en: "On all assets" },
        definition: {
          en: "All of a person's property is treated as sold when they give up citizenship or long-term residence, and the gain above an exclusion is taxed.",
        },
      },
    ],
    edgeCases: [
      {
        en: "A place is coded 0 only from a reading of its tax act's provisions on departure as a whole; not finding an exit tax in one article is not enough, and such a place is left uncoded.",
      },
      {
        en: "A threshold that exempts most people does not change the point; who is caught is stated in the reading.",
      },
    ],
    author: AUTHOR,
  },
  {
    key: "compulsion.old_age_pension",
    version: 1,
    label: { en: "Compulsory provision for old age" },
    question: {
      en: "Does the law compel a person to contribute to, or save for, a pension, and does it leave a way out?",
    },
    scale: [
      {
        value: 0,
        label: { en: "No duty" },
        definition: {
          en: "The law requires no contribution or saving for old age; a pension scheme may exist and be joined or not.",
        },
      },
      {
        value: 1,
        label: { en: "Duty, with a choice of provider" },
        definition: {
          en: "The law requires every worker to save or insure for old age, and lets each choose among providers or products, public or private.",
        },
      },
      {
        value: 2,
        label: { en: "Duty to a public scheme, with a way out" },
        definition: {
          en: "The law requires contributions to a public scheme, and lets a person opt out into an equivalent of their own.",
        },
      },
      {
        value: 3,
        label: { en: "Duty to a public scheme, no way out" },
        definition: {
          en: "The law requires contributions to a public scheme or imposes a tax for it, and gives a person no alternative.",
        },
      },
    ],
    edgeCases: [
      {
        en: "A country with a compulsory public first tier and a further compulsory tier with a choice is coded by the first tier, and the reading names the second.",
      },
      {
        en: "A tax earmarked for pensions counts as a contribution if the law ties it to the scheme's benefits.",
      },
      {
        en: "A place is coded only from a reading of the provisions that impose the duty; one that has not been read is left uncoded, not 0.",
      },
    ],
    author: AUTHOR,
  },
  {
    key: "personal.cannabis_use",
    version: 1,
    label: {
      en: "Using cannabis yourself",
      de: "Cannabis selbst konsumieren",
      fr: "Consommer soi-même du cannabis",
      it: "Consumare cannabis personalmente",
      ru: "Личное употребление каннабиса",
    },
    question: {
      en: "What does the law do to an adult who uses cannabis, or holds a small amount for their own use?",
      de: "Was tut das Gesetz einer erwachsenen Person, die Cannabis konsumiert oder eine kleine Menge für den eigenen Konsum besitzt?",
      fr: "Que fait la loi à un adulte qui consomme du cannabis, ou en détient une petite quantité pour son propre usage ?",
      it: "Che cosa fa la legge a un adulto che consuma cannabis, o ne detiene una piccola quantità per uso personale?",
      ru: "Что закон делает со взрослым, который употребляет каннабис или хранит небольшое количество для себя?",
    },
    scale: [
      {
        value: 0,
        label: {
          en: "Allowed",
          de: "Erlaubt",
          fr: "Autorisé",
          it: "Consentito",
          ru: "Разрешено",
        },
        definition: {
          en: "An adult may use cannabis and hold an amount for their own use without committing an offence; the law may set limits on the amount, on where, and on sale.",
          de: "Eine erwachsene Person darf Cannabis konsumieren und eine Menge für den eigenen Konsum besitzen, ohne eine Straftat zu begehen; das Gesetz kann Menge, Ort und Verkauf begrenzen.",
          fr: "Un adulte peut consommer du cannabis et en détenir pour son propre usage sans commettre d'infraction ; la loi peut limiter la quantité, le lieu et la vente.",
          it: "Un adulto può consumare cannabis e detenerne per uso personale senza commettere un reato; la legge può limitare quantità, luogo e vendita.",
          ru: "Взрослый может употреблять каннабис и хранить его для себя, не совершая правонарушения; закон может ограничивать количество, место и продажу.",
        },
      },
      {
        value: 1,
        label: {
          en: "A fine, and a small amount is not punished",
          de: "Eine Busse, und eine kleine Menge ist straflos",
          fr: "Une amende, et une petite quantité n'est pas punie",
          it: "Una multa, e una piccola quantità non è punita",
          ru: "Штраф, а небольшое количество не наказывается",
        },
        definition: {
          en: "Using is an offence punished by a fine only, and the law itself names a small amount held for one's own use that is not punishable.",
          de: "Der Konsum ist eine Übertretung, die nur mit Busse bestraft wird, und das Gesetz selbst nennt eine kleine Menge für den eigenen Konsum, die nicht strafbar ist.",
          fr: "La consommation est une infraction punie d'une amende seulement, et la loi elle-même désigne une petite quantité détenue pour son propre usage qui n'est pas punissable.",
          it: "Il consumo è un'infrazione punita solo con una multa, e la legge stessa indica una piccola quantità per uso personale che non è punibile.",
          ru: "Употребление — правонарушение, наказуемое только штрафом, и сам закон называет небольшое количество для себя, которое не наказывается.",
        },
      },
      {
        value: 2,
        label: {
          en: "A fine",
          de: "Eine Busse",
          fr: "Une amende",
          it: "Una multa",
          ru: "Штраф",
        },
        definition: {
          en: "Using or holding for one's own use is punished by a fine only; no amount is exempt by law, though a court or prosecutor may drop a minor case.",
          de: "Konsum oder Besitz für den eigenen Konsum wird nur mit Busse bestraft; keine Menge ist von Gesetzes wegen straflos, auch wenn ein Gericht oder die Staatsanwaltschaft einen leichten Fall einstellen kann.",
          fr: "Consommer ou détenir pour son propre usage est puni d'une amende seulement ; aucune quantité n'est exemptée par la loi, même si un tribunal ou le parquet peut classer un cas mineur.",
          it: "Consumare o detenere per uso personale è punito solo con una multa; nessuna quantità è esente per legge, anche se un tribunale o la procura possono archiviare un caso lieve.",
          ru: "Употребление или хранение для себя наказывается только штрафом; никакое количество не освобождено законом, хотя суд или прокурор могут прекратить незначительное дело.",
        },
      },
      {
        value: 3,
        label: {
          en: "Prison is possible",
          de: "Freiheitsstrafe möglich",
          fr: "La prison est possible",
          it: "Il carcere è possibile",
          ru: "Возможно лишение свободы",
        },
        definition: {
          en: "Using or holding for one's own use can be punished with prison.",
          de: "Konsum oder Besitz für den eigenen Konsum kann mit Freiheitsstrafe bestraft werden.",
          fr: "Consommer ou détenir pour son propre usage peut être puni de prison.",
          it: "Consumare o detenere per uso personale può essere punito con il carcere.",
          ru: "Употребление или хранение для себя может наказываться лишением свободы.",
        },
      },
    ],
    edgeCases: [
      {
        en: "Prison served only because a fine was not paid does not make a case 3; the reading states it.",
        de: "Eine Freiheitsstrafe, die nur verbüsst wird, weil eine Busse nicht bezahlt wurde, macht einen Fall nicht zu 3; die Lesung nennt sie.",
        fr: "Une peine de prison purgée seulement parce qu'une amende n'a pas été payée ne fait pas passer un cas à 3 ; la lecture la mentionne.",
        it: "Il carcere scontato solo perché una multa non è stata pagata non porta un caso a 3; la lettura lo indica.",
        ru: "Лишение свободы только за неуплату штрафа не делает случай равным 3; это указано в прочтении.",
      },
      {
        en: "A fixed-fine procedure (a ticket on the spot) is still a fine; the reading names the amount.",
        de: "Ein Ordnungsbussenverfahren (eine Busse auf der Stelle) ist weiterhin eine Busse; die Lesung nennt den Betrag.",
        fr: "Une procédure d'amende d'ordre (une amende sur-le-champ) reste une amende ; la lecture en donne le montant.",
        it: "Una procedura di multa disciplinare (sul posto) resta una multa; la lettura ne indica l'importo.",
        ru: "Упрощённый штраф на месте — тоже штраф; в прочтении указана сумма.",
      },
      {
        en: "Medical use, scientific trials and a stricter rule for using in company are stated in the reading; they do not change the point, which is about an adult alone.",
        de: "Medizinische Verwendung, wissenschaftliche Versuche und eine strengere Regel für den gemeinsamen Konsum stehen in der Lesung; sie ändern den Punkt nicht, der eine erwachsene Person allein betrifft.",
        fr: "L'usage médical, les essais scientifiques et une règle plus sévère pour l'usage en groupe figurent dans la lecture ; ils ne changent pas le point, qui concerne un adulte seul.",
        it: "L'uso medico, le sperimentazioni scientifiche e una regola più severa per il consumo in compagnia sono indicati nella lettura; non cambiano il punto, che riguarda un adulto da solo.",
        ru: "Медицинское применение, научные испытания и более строгое правило для совместного употребления указаны в прочтении; они не меняют балл, который касается одного взрослого.",
      },
    ],
    freer: "lower",
    author: CANNABIS_AUTHOR,
  },
]);
