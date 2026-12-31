/**
 * Runs the suggestions for one aim (suggest.ts): the words to look for, then
 * the held law read side by side (the place's own, other places', the
 * templates), then one question that chooses among what was read, then a
 * wording for each provision chosen.
 *
 * Everything outside is handed in: the model and the reading of the law. So
 * the whole run is tested with a model that says what a test wants it to say,
 * and nothing in it can write anywhere: it has no database to write to.
 */
import type { Completer } from "../ask/plan";
import type { ProvisionHit } from "../search";
import {
  adaptOf,
  changeOf,
  chooseMessages,
  chosenFrom,
  outlineOf,
  planFrom,
  planFromAim,
  planMessages,
  shownText,
  templateOf,
  wordingFrom,
  wordingMessages,
  type ChangeSuggestion,
  type Chosen,
  type Context,
  type ElsewhereHit,
  type HeldProvision,
  type Shown,
  type SuggestEvent,
  type SuggestPlan,
  type TemplateShown,
} from "./suggest";

/** Some free models think before they write, and with 1,000 they returned nothing. */
const TOKENS = 1800;
/** A wording is a whole provision, come back. */
const WORDING_TOKENS = 2600;

/** How the held law is read. Every function only reads. */
export interface SuggestSources {
  /** The languages the place's law is held in, as English names, the most used first. */
  lawLanguages: () => Promise<string[]>;
  /** The languages other places' law is held in, as English names, the most used first. */
  otherLanguages: () => Promise<string[]>;
  /** Provisions of the place's own law that carry the plan's words, or the aim's own. */
  here: (plan: SuggestPlan, aim: string) => Promise<ProvisionHit[]>;
  /** Provisions of other places' law, one for each act. */
  elsewhere: (plan: SuggestPlan) => Promise<ElsewhereHit[]>;
  /** The templates held, and the empty act. */
  models: () => Promise<{ templates: TemplateShown[]; blank: string | null }>;
  /** A provision whole, as a change to its act would be pinned to it; null when it is not held so. */
  provision: (actId: string, path: string) => Promise<HeldProvision | null>;
}

export interface SuggestInput {
  aim: string;
  /** The place, as the model is told it and as the reader is. */
  place: string;
  placeName: string;
  /** The reader's language, in English. */
  language: string;
  /** Names of places a sentence could name, in English and in the reader's language. */
  places: readonly string[];
  sources: SuggestSources;
  /** Asks the models, the nth of them first. */
  askFrom: (start: number) => Completer;
  emit: (event: SuggestEvent) => void;
}

export async function runSuggest(input: SuggestInput): Promise<void> {
  const { aim, place, sources, emit } = input;
  const context: Context = { aim, place: [place, input.placeName], places: input.places };
  const ask = (start: number, messages: Parameters<Completer>[0]["messages"], maxTokens = TOKENS) =>
    input
      .askFrom(start)({ messages, maxTokens })
      .then((reply) => reply.text)
      .catch(() => null);

  emit({ type: "step", step: "plan" });
  const [lawLanguages, otherLanguages] = await Promise.all([
    sources.lawLanguages(),
    sources.otherLanguages(),
  ]);
  let plan: SuggestPlan | null = null;
  // Once more, from another model, when the reply is not what was asked for.
  for (const start of [0, 1]) {
    const reply = await ask(start, planMessages(aim, place, lawLanguages, otherLanguages));
    // Nobody answered: the same models are not asked again, and nothing can be chosen either.
    if (reply === null) return emit({ type: "error" });
    plan = planFrom(reply);
    if (plan) break;
  }
  // No usable words from a model: the person's own still find law written in their language.
  // The place's own name finds every law of every place: it is no word to search with.
  const named = [place, input.placeName].map((name) => name.toLowerCase());
  const unnamed = (terms: readonly string[]) =>
    terms.filter((term) => !named.some((name) => name.includes(term.toLowerCase())));
  const planned = plan ?? planFromAim(aim);
  const found: SuggestPlan = {
    words: unnamed(planned.words),
    subject: unnamed(planned.subject),
    elsewhere: unnamed(planned.elsewhere),
    acts: planned.acts,
  };

  emit({ type: "step", step: "read" });
  const [here, elsewhere, models] = await Promise.all([
    sources.here(found, aim),
    sources.elsewhere(found),
    sources.models(),
  ]);
  const shown: Shown = { here, elsewhere, ...models };
  emit({
    type: "read",
    here: here.length,
    elsewhere: elsewhere.length,
    templates: models.templates.length,
    shown: [
      ...here.map((hit) => shownText(hit, null)),
      ...elsewhere.map((hit) => shownText(hit, hit.placeName)),
    ],
    words: [...new Set([...found.words, ...found.acts, ...found.subject, ...found.elsewhere])],
  });
  // Nothing was read and there is nothing to write on: no question is worth asking.
  if (here.length + elsewhere.length + models.templates.length === 0 && !models.blank) {
    emit({ type: "suggestions", suggestions: [] });
    return emit({ type: "done", dropped: 0 });
  }

  emit({ type: "step", step: "choose" });
  const words = [...found.words, ...found.subject];
  let chosen: Chosen | null = null;
  for (const start of [1, 0]) {
    const reply = await ask(
      start,
      chooseMessages(aim, place, shown, words, input.language, lawLanguages[0] ?? input.language),
    );
    if (reply === null) break;
    chosen = chosenFrom(reply, shown, context) ?? chosen;
    if (chosen) break;
  }
  // An answer that could not be read is no answer; it is not shown as "nothing fits".
  if (!chosen) return emit({ type: "error" });
  let dropped = chosen.unmapped + chosen.refused;

  const changes: ChangeSuggestion[] = [];
  for (const { hit, why } of chosen.changes) {
    const held = await sources.provision(hit.actId, hit.path).catch(() => null);
    // Found by the search and not held as a change would need it: it cannot be drafted against.
    if (!held) dropped++;
    else changes.push(changeOf(hit, held, why));
  }
  emit({
    type: "suggestions",
    suggestions: [
      ...changes,
      ...chosen.adapt.map(({ hit, why }) => adaptOf(hit, why, words)),
      ...chosen.templates.map(({ template, why }) => templateOf(template, why)),
      ...(chosen.outline && shown.blank ? [outlineOf(shown.blank, chosen.outline)] : []),
    ],
  });

  const writable = changes.filter((c) => c.writing);
  if (writable.length > 0) emit({ type: "step", step: "write" });
  await Promise.all(
    writable.map(async (change, i) => {
      // Each model has a minute's allowance of its own: every wording starts at another.
      const reply = await ask(
        i,
        wordingMessages(aim, place, {
          heading: change.heading,
          text: change.present,
          lang: change.lang,
        }),
        WORDING_TOKENS,
      );
      const text =
        reply === null
          ? null
          : wordingFrom(
              reply,
              { heading: change.heading, text: change.present, actTitle: change.actTitle },
              context,
            );
      // A reply that was no wording, or said more than the provision does, is left out and counted.
      if (reply !== null && text === null) dropped++;
      emit({ type: "wording", id: change.id, text });
    }),
  );
  emit({ type: "done", dropped });
}
