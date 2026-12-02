/**
 * A byte stream that errors if the source sends nothing for `ms`: the client's own end to a
 * turn whose server went quiet, so "Stop" never shows for ever.
 */
export function quietGuard(
  source: ReadableStream<Uint8Array>,
  ms: number,
): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const quiet = new Promise<"quiet">((resolve) => {
        timer = setTimeout(() => resolve("quiet"), ms);
      });
      try {
        const next = await Promise.race([reader.read(), quiet]);
        if (next === "quiet") {
          void reader.cancel().catch(() => undefined);
          controller.error(new Error("The stream went quiet"));
          return;
        }
        if (next.done) controller.close();
        else controller.enqueue(next.value);
      } catch (error) {
        controller.error(error);
      } finally {
        clearTimeout(timer);
      }
    },
    cancel: (reason) => reader.cancel(reason),
  });
}
