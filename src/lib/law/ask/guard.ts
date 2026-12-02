/**
 * Guards for the law-ask turn: a step that goes quiet must end, and an answer must never talk
 * about "the provided provisions" (the reader sees only the law).
 */

/** Yields what `source` yields, but throws if it says nothing for `idleMs`. */
export async function* idleGuard<T>(source: AsyncIterable<T>, idleMs: number): AsyncGenerator<T> {
  const iterator = source[Symbol.asyncIterator]();
  try {
    for (;;) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const quiet = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`No word for ${Math.round(idleMs / 1000)} s`)),
          idleMs,
        );
      });
      let next: IteratorResult<T>;
      try {
        next = await Promise.race([iterator.next(), quiet]);
      } finally {
        clearTimeout(timer);
      }
      if (next.done) return;
      yield next.value;
    }
  } finally {
    // Best effort, never awaited: a stuck source must not hold the turn.
    void Promise.resolve(iterator.return?.()).catch(() => undefined);
  }
}

/** Rejects if `work` takes longer than `ms`; the work itself is left to its own signal. */
export function withDeadline<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Turn passed its ${Math.round(ms / 1000)} s deadline`)),
      ms,
    );
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/** Wording that shows the model talking about its own input, in every language the site speaks. */
const LEAK =
  /\b(?:provided|supplied|given)\s+(?:provisions?|texts?|material|materials|sources?|excerpts?|documents?|context)\b|\b(?:provisions?|texts?|material|materials|sources?|excerpts?)\s+(?:you|that\s+(?:you\s+)?(?:were|was|have\s+been)|which\s+(?:you\s+)?(?:were|was))\s+(?:provided|given|supplied|gave|provided\s+to\s+me)\b|\bmaterial\s+you\s+(?:provided|gave|shared)\b|\bthe\s+(?:provisions?|texts?|material|sources?)\s+provided\b|\b(?:bereitgestellten?|zur\s+Verfügung\s+gestellten?|vorliegenden|übermittelten)\s+(?:Bestimmungen|Texte?|Unterlagen|Quellen|Materialien?)\b|\b(?:dispositions|textes?|sources|documents|extraits)\s+fournis?e?s?\b|\b(?:disposizioni|testi|fonti|materiali)\s+forniti?e?\b|предоставленн\p{L}*\s+(?:положени|текст|материал|источник)|(?:提供的|所提供的)(?:条文|条款|文本|材料|资料)|提供された(?:条文|規定|テキスト|資料)|제공된\s*(?:조문|규정|텍스트|자료)/iu;

/** True if a finished answer speaks of what it was "provided" instead of simply of the law. */
export const leaksItsInput = (answer: string): boolean => LEAK.test(answer);

/** Said to the model for the one rewrite. */
export const NO_LEAK_NOTE =
  'Rewrite the answer. Do not use words such as "provided provisions", "the provided text", "the material you provided" or "the sources given": name the act and article itself, as a lawyer would, and say "the law" or "the provisions of <act>".';
