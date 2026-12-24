/** The corpus as Lean 4 source: each act's structure, its references, and the exact list of broken ones. */
import type { Corpus, Reference } from "./corpus";

const SUFFIXES =
  "bis ter quater quinquies sexies septies octies novies decies undecies duodecies terdecies quaterdecies".split(
    " ",
  );

/** 64 n + s, as `formal/law/Law.lean` says. */
export function code(number: string): number {
  const m = /^(\d+)([a-z]*)$/.exec(number);
  if (!m) throw new Error(`not a number the code knows: ${number}`);
  const s = m[2]!;
  const place = s === "" ? 0 : s.length === 1 ? s.charCodeAt(0) - 96 : 27 + SUFFIXES.indexOf(s);
  if (s.length > 1 && !SUFFIXES.includes(s)) throw new Error(`unknown suffix: ${number}`);
  return Number(m[1]) * 64 + place;
}

/** "a" 1, "z" 26, "aa" 27 …: the place in the alphabet, as in a spreadsheet's columns. */
export const letterCode = (letter: string): number =>
  [...letter].reduce((n, c) => n * 26 + c.charCodeAt(0) - 96, 0);

const name = (prefix: string, lr: string) => `${prefix}_${lr.replaceAll(".", "_")}`;
const letters = (map: ReadonlyMap<string, boolean>) =>
  `[${[...map].map(([l, gone]) => `(${letterCode(l)},${gone})`).join(",")}]`;

const FAULT = (r: Reference) =>
  `.${r.fault!.kind}${r.fault!.part[0]!.toUpperCase()}${r.fault!.part.slice(1)}`;

/** File name → Lean source. Acts are grouped by the first digit of their number. */
export function toLean(corpus: Corpus): Map<string, string> {
  const files = new Map<string, string>();
  const cited = new Set(corpus.references.map((r) => r.to.lr));
  const groups = [...new Set(corpus.acts.map((a) => a.lr[0]!))].sort();
  for (const g of groups) {
    const defs = corpus.acts
      .filter((a) => a.lr[0] === g && cited.has(a.lr))
      .map((a) => {
        const arts = [...a.articles].map(
          ([n, s]) =>
            `  ⟨${code(n)},${s.repealed},[${[...s.paragraphs]
              .map(([p, x]) => `⟨${code(p)},${x.repealed},${letters(x.letters)}⟩`)
              .join(",")}],${letters(s.letters)}⟩`,
        );
        return `/-- LR ${a.lr} -/\ndef ${name("act", a.lr)} : List Art := [\n${arts.join(",\n")}]`;
      });
    files.set(
      `Acts${g}.lean`,
      `import Law\nset_option maxRecDepth 100000\nnamespace Law\n\n${defs.join("\n\n")}\n\nend Law\n`,
    );
  }
  for (const g of groups) {
    const byAct = new Map<string, Reference[]>();
    for (const r of corpus.references)
      if (r.from.lr[0] === g) byAct.set(r.from.lr, [...(byAct.get(r.from.lr) ?? []), r]);
    // Only the groups these references name, so Lean can check the files side by side.
    const imports = [...new Set([...byAct.values()].flat().map((r) => r.to.lr[0]!))]
      .sort()
      .map((x) => `import Acts${x}`)
      .join("\n");
    const parts = [...byAct].map(([lr, refs]) => {
      const row = (r: Reference) =>
        [
          code(r.from.article),
          name("act", r.to.lr),
          code(r.to.article),
          r.to.paragraph ? code(r.to.paragraph) : 0,
          r.to.letter ? letterCode(r.to.letter) : 0,
          r.to.range ?? false,
        ].join(",");
      const bad = refs
        .filter((r) => r.fault)
        .map((r) => {
          const [site, , art, par, letter] = row(r).split(",");
          return `(${site},${art},${par},${letter},${FAULT(r)})`;
        });
      return [
        `def ${name("refs", lr)} : List Ref := [\n${refs.map((r) => `  ⟨${row(r)}⟩`).join(",\n")}]`,
        `/-- LR ${lr}: of ${refs.length} references, exactly these are broken. -/`,
        `theorem ${name("broken", lr)} : broken ${name("refs", lr)} = [${bad.join(", ")}] := by decide +kernel`,
      ].join("\n");
    });
    files.set(
      `Refs${g}.lean`,
      `${imports}\nset_option maxRecDepth 100000\nnamespace Law\n\n${parts.join("\n\n")}\n\nend Law\n`,
    );
  }
  const mods = ["Law", ...groups.map((g) => `Acts${g}`), ...groups.map((g) => `Refs${g}`)];
  files.set(
    "lakefile.toml",
    `name = "law"\ndefaultTargets = ["Law"]\n\n[[lean_lib]]\nname = "Law"\nroots = [${mods.map((m) => `"${m}"`).join(", ")}]\n`,
  );
  return files;
}
