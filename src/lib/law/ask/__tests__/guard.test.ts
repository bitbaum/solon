import { describe, expect, it } from "vitest";
import { idleGuard, leaksItsInput, withDeadline } from "../guard";

async function* stalls(): AsyncGenerator<string> {
  yield "a";
  await new Promise(() => undefined); // never resolves: a model that stops mid-answer
}

describe("the write step always ends", () => {
  it("idleGuard throws when the stream goes quiet after a word", async () => {
    const seen: string[] = [];
    await expect(
      (async () => {
        for await (const x of idleGuard(stalls(), 30)) seen.push(x);
      })(),
    ).rejects.toThrow(/No word/);
    expect(seen).toEqual(["a"]);
  });

  it("idleGuard passes a stream that finishes", async () => {
    async function* ok() {
      yield 1;
      yield 2;
    }
    const seen: number[] = [];
    for await (const x of idleGuard(ok(), 100)) seen.push(x);
    expect(seen).toEqual([1, 2]);
  });

  it("withDeadline rejects a turn that never settles", async () => {
    await expect(withDeadline(new Promise(() => undefined), 20)).rejects.toThrow(/deadline/);
    await expect(withDeadline(Promise.resolve(7), 20)).resolves.toBe(7);
  });
});

describe("an answer never talks about what it was given", () => {
  it.each([
    "Based on the provided provisions, you may sublet.",
    "According to the provided text, notice is three months.",
    "The material you provided does not say.",
    "Die bereitgestellten Bestimmungen sagen nichts.",
    "Selon les dispositions fournies, le délai est de trois mois.",
    "Secondo i testi forniti, il termine è di tre mesi.",
    "根据提供的条文，期限为三个月。",
    "提供された条文によれば、",
    "제공된 조문에 따르면",
    "Согласно предоставленным положениям, срок три месяца.",
  ])("rejects: %s", (text) => expect(leaksItsInput(text)).toBe(true));

  it.each([
    "Art. 266a OR sets the notice at three months.",
    "Services provided by the landlord are covered by Art. 257a OR.",
    "The tenant must be provided with a receipt.",
  ])("keeps: %s", (text) => expect(leaksItsInput(text)).toBe(false));
});
