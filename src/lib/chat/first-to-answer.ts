/**
 * One short question, answered by whichever free model is quickest.
 *
 * `complete()` walks the chain and gives each model its whole time before it
 * asks the next. On a day the quick models are spent, a reader waits behind
 * two or three queues in a row. Here the next model is asked as soon as one
 * refuses, or has said nothing for a few seconds, and the first answer wins;
 * the others are cancelled. A model that said it is spent is left out until
 * the time it named.
 */
import {
  complete,
  createLinkCooldown,
  type CompleteOptions,
  type CompleteResult,
  type Link,
} from "@bitbaum/ai-kit";

const cooldown = createLinkCooldown();
/** A model that answers at all has usually done so by now. */
const HEAD_START_MS = 5_000;

export async function firstToAnswer(
  options: Omit<CompleteOptions, "chain"> & { chain: Link[] },
  headStartMs = HEAD_START_MS,
): Promise<CompleteResult> {
  const links = cooldown.filter(options.chain);
  const rest = new AbortController();
  const signal = options.signal ? AbortSignal.any([options.signal, rest.signal]) : rest.signal;
  try {
    return await new Promise<CompleteResult>((resolve, reject) => {
      let next = 0;
      let running = 0;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const ask = () => {
        clearTimeout(timer);
        const link = links[next++];
        if (!link || signal.aborted) {
          if (running === 0) reject(new Error("No model answered"));
          return;
        }
        running++;
        if (next < links.length) timer = setTimeout(ask, headStartMs);
        complete({ ...options, chain: [link], signal, onLinkFailure: cooldown.record }).then(
          resolve,
          () => {
            running--;
            ask();
          },
        );
      };
      ask();
      rest.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
    });
  } finally {
    rest.abort();
  }
}
