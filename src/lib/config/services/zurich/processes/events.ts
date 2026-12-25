/**
 * What happens in a life, and every dealing with the authorities it brings,
 * in order. A step is one of the processes with when to do it, or a sentence
 * of its own where no office is involved.
 */
import type { TaskText } from "../../types";
import { t } from "./shape";

export interface EventStep {
  when: TaskText;
  /** The id of a process (index.ts). */
  process?: string;
  /** Why it matters here, or the step itself when it is no process. */
  note?: TaskText;
}
export interface LifeEvent {
  id: string;
  title: TaskText;
  lead: TaskText;
  steps: readonly EventStep[];
}

const step = (when: TaskText, process: string, note?: TaskText): EventStep => ({
  when,
  process,
  ...(note && { note }),
});
const say = (when: TaskText, note: TaskText): EventStep => ({ when, note });

export const EVENTS: readonly LifeEvent[] = [
  {
    id: "moving-here",
    title: t("Moving to Zürich", "Nach Zürich ziehen"),
    lead: t(
      "From abroad or from another commune: the first year, in order.",
      "Aus dem Ausland oder einer anderen Gemeinde: das erste Jahr der Reihe nach.",
    ),
    steps: [
      step(
        t("Within 14 days, from abroad", "Innert 14 Tagen, aus dem Ausland"),
        "move-from-abroad",
      ),
      step(
        t("Within 14 days, from another commune", "Innert 14 Tagen, aus einer anderen Gemeinde"),
        "move-in",
      ),
      step(
        t(
          "Foreign nationals, at the same visit",
          "Ausländische Staatsangehörige, beim gleichen Besuch",
        ),
        "residence-permit",
      ),
      step(t("Within three months", "Innert drei Monaten"), "health-insurance"),
      step(
        t("Children: as soon as you have an address", "Kinder: sobald Sie eine Adresse haben"),
        "kindergarten",
      ),
      step(t("With a dog: within ten days", "Mit Hund: innert zehn Tagen"), "dog"),
      step(t("With a car", "Mit Auto"), "register-car"),
      step(t("Within 12 months", "Innert 12 Monaten"), "driving-licence-exchange"),
      step(
        t(
          "By 31 March of the next year, or as the tax office writes to you",
          "Bis 31. März des Folgejahres oder wie das Steueramt schreibt",
        ),
        "tax-return",
      ),
    ],
  },
  {
    id: "having-a-baby",
    title: t("Having a baby", "Ein Kind bekommen"),
    lead: t(
      "What to arrange before the birth, in the first days and in the first months.",
      "Was vor der Geburt, in den ersten Tagen und in den ersten Monaten zu tun ist.",
    ),
    steps: [
      step(
        t("Before the birth, unmarried parents", "Vor der Geburt, nicht verheiratete Eltern"),
        "paternity",
      ),
      step(
        t("Before the birth", "Vor der Geburt"),
        "childcare-subsidy",
        t(
          "Ask early for a nursery place; subsidised ones are not in every nursery.",
          "Früh nach einem Kitaplatz fragen; nicht jede Kita hat subventionierte Plätze.",
        ),
      ),
      step(t("Within 24 hours of the birth", "Innert 24 Stunden nach der Geburt"), "birth"),
      step(
        t("Within three months", "Innert drei Monaten"),
        "health-insurance",
        t("The child needs its own insurance.", "Das Kind braucht eine eigene Versicherung."),
      ),
      step(t("After the birth", "Nach der Geburt"), "maternity-pay"),
      step(t("After the birth", "Nach der Geburt"), "child-allowance"),
      step(t("If money is tight", "Wenn das Geld knapp ist"), "premium-reduction"),
      step(t("The year the child turns 4", "Im Jahr des 4. Geburtstags"), "kindergarten"),
    ],
  },
  {
    id: "losing-a-job",
    title: t("Losing your job", "Die Stelle verlieren"),
    lead: t(
      "The order matters: each day before you register is a day without benefit.",
      "Die Reihenfolge zählt: Jeder Tag vor der Anmeldung ist ein Tag ohne Geld.",
    ),
    steps: [
      say(
        t("The day you get notice", "Am Tag der Kündigung"),
        t(
          "Ask for the reasons in writing, and start looking for work: the RAV wants to see it from this day.",
          "Schriftlich eine Begründung verlangen und mit der Stellensuche beginnen: Das RAV will sie ab diesem Tag sehen.",
        ),
      ),
      step(
        t(
          "At once, at the latest on the first day without work",
          "Sofort, spätestens am ersten Tag ohne Arbeit",
        ),
        "unemployment",
      ),
      step(
        t("Notice unfair, or wages missing", "Kündigung missbräuchlich oder Lohn fehlt"),
        "wage-claim",
        t(
          "Object in writing before the notice period ends.",
          "Vor Ende der Kündigungsfrist schriftlich Einsprache erheben.",
        ),
      ),
      say(
        t("Within 31 days of the job ending", "Innert 31 Tagen nach dem letzten Lohn"),
        t(
          "Your employer's accident insurance runs for 31 more days. Unemployment benefit covers accidents again; without it, extend the cover or tell your health insurer.",
          "Die Unfallversicherung des Arbeitgebers läuft noch 31 Tage. Mit Arbeitslosengeld sind Sie wieder versichert; ohne verlängern Sie sie oder melden sich bei der Krankenkasse.",
        ),
      ),
      step(t("If your income falls", "Wenn das Einkommen sinkt"), "premium-reduction"),
      step(
        t("If it is not enough to live on", "Wenn es nicht zum Leben reicht"),
        "social-assistance",
      ),
    ],
  },
  {
    id: "starting-a-business",
    title: t("Starting a business", "Eine Firma gründen"),
    lead: t(
      "Choose the form first; the rest follows from it.",
      "Zuerst die Rechtsform wählen, daraus folgt der Rest.",
    ),
    steps: [
      say(
        t("First, without a Swiss passport", "Zuerst, ohne Schweizer Pass"),
        t(
          "Check what your permit allows: each page below answers it for your permit.",
          "Prüfen, was Ihr Ausweis erlaubt: Jede Seite unten beantwortet es für Ihren Ausweis.",
        ),
      ),
      step(t("Alone, simple and cheap", "Allein, einfach und günstig"), "sole-business"),
      step(
        t("Limited liability, or with partners", "Beschränkte Haftung oder zu mehreren"),
        "gmbh",
      ),
      step(t("Together, not for profit", "Gemeinsam, ohne Gewinnziel"), "association"),
      step(t("With food or drink", "Mit Essen oder Getränken"), "restaurant"),
      step(
        t(
          "When you convert premises or change their use",
          "Beim Umbau oder einer neuen Nutzung von Räumen",
        ),
        "building-permit",
      ),
      step(t("For events outdoors", "Für Anlässe im Freien"), "public-event"),
      step(t("Every year", "Jedes Jahr"), "tax-return"),
    ],
  },
  {
    id: "renting",
    title: t("Renting a home", "Eine Wohnung mieten"),
    lead: t(
      "From the application to the day something goes wrong.",
      "Von der Bewerbung bis zum Tag, an dem etwas schiefgeht.",
    ),
    steps: [
      step(t("Before you apply for a flat", "Vor der Bewerbung"), "debt-extract"),
      step(t("Within 14 days of moving in", "Innert 14 Tagen nach dem Einzug"), "move-within"),
      say(
        t("Within 30 days of taking over the flat", "Innert 30 Tagen nach der Übernahme"),
        t(
          "Much dearer than for the tenant before you, or you had to take it out of need? You can contest the starting rent at the tenancy board.",
          "Viel teurer als bei der Vormieterschaft, oder aus Not unterschrieben? Den Anfangsmietzins können Sie bei der Schlichtungsbehörde anfechten.",
        ),
      ),
      step(t("When something is broken", "Wenn etwas kaputt ist"), "home-defects"),
      step(
        t("Within 30 days of an increase", "Innert 30 Tagen nach einer Erhöhung"),
        "rent-increase",
      ),
      step(t("Within 30 days of notice", "Innert 30 Tagen nach einer Kündigung"), "rent-notice"),
    ],
  },
  {
    id: "building",
    title: t("Building or converting", "Bauen und umbauen"),
    lead: t(
      "Most time is lost on incomplete papers, so the first talk pays off.",
      "Am meisten Zeit kosten unvollständige Unterlagen, darum lohnt sich das erste Gespräch.",
    ),
    steps: [
      say(
        t("Before you plan", "Vor der Planung"),
        t(
          "Look up the zone and protected features of your plot in the Katasterauskunft, and ask whether your project needs a permit at all.",
          "In der Katasterauskunft Zone und Schutzobjekte des Grundstücks nachsehen und klären, ob es überhaupt eine Bewilligung braucht.",
        ),
      ),
      step(
        t("Two to five months before you start", "Zwei bis fünf Monate vor Baubeginn"),
        "building-permit",
      ),
      say(
        t("A neighbour builds", "Die Nachbarschaft baut"),
        t(
          "Ask for the decision in writing within 20 days of the public notice if you may want to contest it.",
          "Innert 20 Tagen seit der Ausschreibung schriftlich den Bauentscheid verlangen, wenn Sie ihn vielleicht anfechten wollen.",
        ),
      ),
    ],
  },
  {
    id: "marrying",
    title: t("Getting married", "Heiraten"),
    lead: t(
      "The date, the papers and what changes afterwards.",
      "Der Termin, die Papiere und was sich danach ändert.",
    ),
    steps: [
      step(t("Up to 12 months before", "Bis 12 Monate vorher"), "marry"),
      step(
        t(
          "Your spouse lives abroad: within five years",
          "Ehepartner*in im Ausland: innert fünf Jahren",
        ),
        "family-reunion",
      ),
      step(
        t("You move in together: within 14 days", "Sie ziehen zusammen: innert 14 Tagen"),
        "move-within",
      ),
      say(
        t("The year you marry", "Im Jahr der Heirat"),
        t(
          "From then on you file one tax return together.",
          "Ab dann füllen Sie eine gemeinsame Steuererklärung aus.",
        ),
      ),
      step(
        t("Your spouse is Swiss", "Ihre Ehepartner*in ist Schweizer*in"),
        "naturalisation",
        t(
          "There is a simpler route for you: look at the facilitated one.",
          "Für Sie gibt es einen einfacheren Weg: die erleichterte Einbürgerung.",
        ),
      ),
    ],
  },
  {
    id: "a-death",
    title: t("When someone dies", "Wenn jemand stirbt"),
    lead: t(
      "Only the first two steps are urgent. The rest can wait some days.",
      "Nur die ersten zwei Schritte eilen. Der Rest kann einige Tage warten.",
    ),
    steps: [
      step(t("Within 48 hours", "Innert 48 Stunden"), "death"),
      say(
        t("In the first days", "In den ersten Tagen"),
        t(
          "Tell the employer or pension fund, the health insurer, the bank and the landlord. The heirs may end a lease with the statutory notice to the next statutory date.",
          "Arbeitgeber oder Pensionskasse, Krankenkasse, Bank und Vermieterschaft informieren. Die Erb*innen können den Mietvertrag mit der gesetzlichen Frist auf den nächsten gesetzlichen Termin kündigen.",
        ),
      ),
      say(
        t("As soon as you find it", "Sobald Sie es finden"),
        t(
          "Hand in any will at the Bezirksgericht at once, even if you think it is not valid.",
          "Ein Testament unverzüglich dem Bezirksgericht einreichen, auch wenn Sie es für ungültig halten.",
        ),
      ),
      say(
        t("Within three months", "Innert drei Monaten"),
        t(
          "If there may be more debts than assets, the heirs can refuse the inheritance at the Bezirksgericht. After three months it counts as accepted.",
          "Sind mehr Schulden als Vermögen möglich, können die Erb*innen die Erbschaft beim Bezirksgericht ausschlagen. Nach drei Monaten gilt sie als angenommen.",
        ),
      ),
      step(
        t("Widows, widowers and orphans", "Witwen, Witwer und Waisen"),
        "pension",
        t(
          "Ask the same office for the survivor's pension.",
          "Bei der gleichen Stelle die Hinterlassenenrente beantragen.",
        ),
      ),
    ],
  },
  {
    id: "getting-older",
    title: t("Getting older", "Älter werden"),
    lead: t(
      "Pension, help with costs, and who decides if you no longer can.",
      "Rente, Hilfe bei den Kosten und wer entscheidet, wenn Sie es nicht mehr können.",
    ),
    steps: [
      step(t("Some months before you retire", "Einige Monate vor der Pensionierung"), "pension"),
      step(
        t("If the pension is not enough", "Wenn die Rente nicht reicht"),
        "supplementary-benefits",
      ),
      step(t("While you are well", "Solange es Ihnen gut geht"), "care-directive"),
      step(t("If premiums weigh on you", "Wenn die Prämien drücken"), "premium-reduction"),
    ],
  },
  {
    id: "becoming-swiss",
    title: t("Staying for good, becoming Swiss", "Bleiben und Schweizer*in werden"),
    lead: t("From the first permit to the vote.", "Von der ersten Bewilligung bis zum Stimmrecht."),
    steps: [
      step(
        t("On arrival, then before it runs out", "Bei der Ankunft, dann vor Ablauf"),
        "residence-permit",
      ),
      step(t("After five or ten years", "Nach fünf oder zehn Jahren"), "settlement-permit"),
      step(
        t("After ten years, with a C permit", "Nach zehn Jahren, mit C-Bewilligung"),
        "naturalisation",
      ),
      step(t("Then", "Danach"), "passport"),
      say(
        t("From the day you are Swiss and 18", "Ab dem Tag, an dem Sie Schweizer*in und 18 sind"),
        t(
          "You vote in commune, canton and Confederation, and the papers come by post by themselves.",
          "Sie stimmen in Gemeinde, Kanton und Bund ab; die Unterlagen kommen von selbst per Post.",
        ),
      ),
    ],
  },
];
