# Liechtenstein's law, checked in Lean

A law often points at another article: "nach Art. 23". When that article is repealed and the
reference stays, the law points at nothing. This check finds every such reference in Liechtenstein's
own acts (LR 1 to 9) and has Lean recompute the result.

## What it does

1. `scripts/law-faults.ts li` reads the open copy of the law
   ([lexifina/liechtenstein-law](https://github.com/lexifina/liechtenstein-law), at the commit in
   `source-commit`, text of 4 November 2026): the articles, paragraphs and letters of each act, which
   are repealed, and every reference to an article.
2. It writes them as Lean source, with one theorem per act: "of these references, exactly these are
   broken".
3. Lean's kernel recomputes each list. One entry too many or too few and the build fails. This runs
   on GitHub (`.github/workflows/law-proofs.yml`) when the check changes, with no key and no AI.

| | |
|---|---:|
| Acts | 1,239 |
| Articles | 22,017 |
| References checked | 8,247 |
| References left out, because the act they name is not certain or has no articles in the copy | 10,003 |
| Errors shown on Solon | 26 |

## What is proved, and what is not

- **Proved:** given the structure and the references as written down, the list of broken ones is
  exact.
- **Not proved:** that a program read the text rightly, or that a broken reference is an error. Each
  broken reference was therefore read, with the article it points at, by an AI model (Claude) on
  2026-12-24, not by a lawyer. Those that are no errors, mostly references to another act named
  elsewhere in the sentence, are in `data/law/faults/li-reviews.json` with the reason. The errors
  shown were compared with the text Solon holds.
- **Not covered:** acts printed with § (the ABGB, the criminal code and the codes of procedure),
  which the copy keeps as one text or not at all; treaties (LR 0); preambles, final and transitional
  provisions; articles that repeal or amend other law or carry out an EU act, where old or foreign
  numbers are cited on purpose. An error there is not listed here.

The collection's own detectors ([its list](https://github.com/lexifina/liechtenstein-law/tree/main/vulnerabilities))
looked at the same text before, without Lean, and called nine places likely drafting mistakes.
The method follows [lexifina/lean-us-law](https://github.com/lexifina/lean-us-law).

## Run it

```sh
git clone --depth 1 https://github.com/lexifina/liechtenstein-law law
pnpm exec tsx scripts/law-faults.ts li --from law --lean proofs
cp formal/law/lean-toolchain proofs/ && (cd proofs && lake build)
```

After a new version of the text: run it with `--write`, read what it prints, put what is no error
into `li-reviews.json`, and change `source-commit`.
