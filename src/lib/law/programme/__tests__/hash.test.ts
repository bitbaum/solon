import { describe, expect, it } from "vitest";
import { amendmentMessage } from "@/lib/law/amend/hash";
import {
  countProgrammeSupport,
  programmeHash,
  programmeMessage,
  type DeclaredSupport,
  type ProgrammeContent,
} from "../hash";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

const content: ProgrammeContent = {
  authority: "ur",
  title: "A harbour that works",
  aim: "Make the harbour a place ships want to call at.",
  items: [
    { amendment: A, revision: 2, contentHash: "a".repeat(64), note: "Who appoints" },
    { amendment: B, revision: 1, contentHash: "b".repeat(64) },
  ],
};

describe("a programme's content hash", () => {
  it("is the canonical hash, the same whatever order the fields were written in", () => {
    const { items, ...rest } = content;
    expect(programmeHash({ items, ...rest })).toBe(programmeHash(content));
    // Golden: this is a contract anyone can recompute; a change here breaks every signature.
    expect(programmeHash(content)).toBe(
      "ea4433245b789bc3e250fcc85459309a2e7a32f9322ce50d0115dddcbbef9297",
    );
  });

  it("changes with the place, the aim, an item's revision, its words, its note and the order", () => {
    const base = programmeHash(content);
    const [first, second] = content.items as [
      (typeof content.items)[number],
      (typeof content.items)[number],
    ];
    const variants: ProgrammeContent[] = [
      { ...content, authority: "gl" },
      { ...content, aim: `${content.aim} Soon.` },
      { ...content, items: [{ ...first, revision: 3 }, second] },
      { ...content, items: [{ ...first, contentHash: "c".repeat(64) }, second] },
      { ...content, items: [{ ...first, note: "Another note" }, second] },
      { ...content, items: [second, first] },
      { ...content, items: [first] },
    ];
    for (const variant of variants) expect(programmeHash(variant)).not.toBe(base);
  });

  it("leaves an absent note out, so a note added later is a different programme", () => {
    const [first, second] = content.items;
    const without = { ...content, items: [{ ...first!, note: undefined }, second!] };
    const { note: _note, ...bare } = first!;
    expect(programmeHash(without)).toBe(programmeHash({ ...content, items: [bare, second!] }));
  });
});

describe("the message a programme's author or supporter signs", () => {
  it("names the programme, the revision and the hash, and can never be an amendment's message", () => {
    const params = { revision: 1, contentHash: "d".repeat(64), address: "bc1qexample" };
    const message = programmeMessage({ act: "support", programmeId: A, ...params });
    expect(message.split("\n")).toEqual([
      "Law reform programme",
      "act:support",
      `programme:${A}`,
      "revision:1",
      `content:${"d".repeat(64)}`,
      "signer:bc1qexample",
    ]);
    expect(message.split("\n")[0]).not.toBe(
      amendmentMessage({ act: "support", amendmentId: A, ...params }).split("\n")[0],
    );
    expect(programmeMessage({ act: "file", programmeId: A, ...params })).not.toBe(message);
  });
});

describe("who supports all of a programme revision", () => {
  const ann: DeclaredSupport = {
    supporter: "anon:ann",
    proof: "ACCOUNT",
    names: { [A]: "a1", [B]: "b1" },
  };
  const key: DeclaredSupport = {
    supporter: "btc:k",
    proof: "BIP137",
    names: { [A]: "btc:k", [B]: "btc:k" },
  };
  const standing = (set: string[]) => (amendment: string, name: string) =>
    set.includes(`${amendment}:${name}`);

  it("counts a person while their support stands on every item", () => {
    const all = standing([`${A}:a1`, `${B}:b1`, `${A}:btc:k`, `${B}:btc:k`]);
    expect(countProgrammeSupport(content.items, [ann, key], all)).toEqual({
      total: 2,
      signed: 1,
      account: 1,
    });
  });

  it("stops counting a person who withdrew from one item, and counts them again when they return", () => {
    const withdrew = standing([`${A}:a1`, `${A}:btc:k`, `${B}:btc:k`]);
    expect(countProgrammeSupport(content.items, [ann, key], withdrew).total).toBe(1);
    const back = standing([`${A}:a1`, `${B}:b1`]);
    expect(countProgrammeSupport(content.items, [ann], back).total).toBe(1);
  });

  it("does not count support for single items that was never declared for the whole", () => {
    const all = standing([`${A}:x`, `${B}:y`]);
    expect(countProgrammeSupport(content.items, [], all).total).toBe(0);
  });

  it("does not count a declaration that names no standing on a later item", () => {
    const partial: DeclaredSupport = {
      supporter: "anon:p",
      proof: "ACCOUNT",
      names: { [A]: "p1" },
    };
    expect(countProgrammeSupport(content.items, [partial], () => true).total).toBe(0);
  });

  it("counts one person once however often they declared, by their latest declaration", () => {
    const again: DeclaredSupport = { ...ann, names: { [A]: "a1", [B]: "b2" } };
    const stands = standing([`${A}:a1`, `${B}:b2`]);
    expect(countProgrammeSupport(content.items, [ann, again], stands).total).toBe(1);
  });

  it("is nobody for a programme with no draft", () => {
    expect(countProgrammeSupport([], [ann], () => true).total).toBe(0);
  });
});
