/**
 * A slow answer that changes rarely, kept in this process. The first caller
 * waits for it; after `freshMs` the next caller gets the kept answer at once
 * and a new one is fetched behind it, so no reader ever waits for a refresh.
 * A failed fetch leaves the kept answer standing.
 */
export function kept<T>(load: () => Promise<T>, freshMs: number, now = Date.now): () => Promise<T> {
  let held: { at: number; value: Promise<T> } | null = null;
  let refreshing = false;
  return () => {
    if (!held) {
      const mine = { at: now(), value: load() };
      held = mine;
      mine.value.catch(() => {
        if (held === mine) held = null;
      });
      return mine.value;
    }
    if (now() - held.at > freshMs && !refreshing) {
      refreshing = true;
      load()
        .then(
          (value) => {
            held = { at: now(), value: Promise.resolve(value) };
          },
          () => undefined,
        )
        .finally(() => {
          refreshing = false;
        });
    }
    return held.value;
  };
}
