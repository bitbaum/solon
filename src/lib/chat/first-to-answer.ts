/**
 * One short question, answered by whichever free model is quickest.
 *
 * `complete()` walks the chain and gives each model its whole time before it
 * asks the next. On a day the quick models are spent, a reader waits behind
 * two or three queues in a row. Here the next model is asked as soon as one
 * refuses, or has said nothing for a few seconds, and the first answer wins;
 * the others are cancelled. A model that said it is spent is left out until
 * the time it named (cooldown.ts), so a day with none left is known at once;
 * when nobody answers and that time is near, it is waited for.
 */
import { complete, type CompleteOptions, type CompleteResult, type Link } from "@bitbaum/ai-kit";
import { awake, firstBack, spent } from "./cooldown";

/** A model that answers at all has usually done so by now. */
const HEAD_START_MS = 5_000;
/** The free models' limits are by the minute; a wait longer than this is a used-up day. */
const WORTH_WAITING_MS = 25_000;

type Options = Omit<CompleteOptions, "chain"> & {
  chain: Link[];
  /** The longest wait for a spent model to be back. */
  patienceMs?: number;
};

export async function firstToAnswer(
  options: Options,
  headStartMs = HEAD_START_MS,
): Promise<CompleteResult> {
  try {
    return await race(options, awake(options.chain), headStartMs);
  } catch (error) {
    const soonest = firstBack(options.chain);
    const wait = soonest ? Math.max(soonest.until - Date.now(), 0) + 500 : Infinity;
    if (!soonest || wait > (options.patienceMs ?? WORTH_WAITING_MS) || options.signal?.aborted)
      throw error;
    await new Promise((resolve) => setTimeout(resolve, wait));
    return race(options, [soonest.link], headStartMs);
  }
}

async function race(options: Options, links: Link[], headStartMs: number): Promise<CompleteResult> {
  const failed = (link: Link, error: Error) => {
    spent(link, error);
    // Cancelled because another answered is no failure of its own.
    if (!rest.signal.aborted) options.onLinkFailure?.(link, error);
  };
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
        complete({ ...options, chain: [link], signal, onLinkFailure: failed }).then(resolve, () => {
          running--;
          ask();
        });
      };
      ask();
      rest.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
    });
  } finally {
    rest.abort();
  }
}
