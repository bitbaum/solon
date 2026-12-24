/** Liechtenstein's own law (LR 1 to 9) from the open copy: its acts, their structure, their references. */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { articlesOfFile, readArticle, type ArticleShape } from "./read";
import { citationsOf, namesOf, type Target } from "./cite";
import { asArticle, faultOf, type Fault } from "./check";

export interface Act {
  lr: string;
  lgbl: string;
  title: string;
  articles: Map<string, ArticleShape>;
}

export interface Reference {
  from: { lr: string; article: string };
  to: { lr: string } & Target;
  words: string;
  /** The words around it, for a person to judge. */
  context: string;
  fault: Fault | null;
}

export interface Corpus {
  acts: Act[];
  references: Reference[];
  /** References left out because their act is not certain, or its articles are not in the copy. */
  unresolved: number;
}

/** The three acts kept with their whole history are not in the table of current acts. */
const WITH_HISTORY: Record<string, { lr: string; lgbl: string }> = {
  lv: { lr: "101", lgbl: "1921.015" },
  vrg: { lr: "161", lgbl: "1973.050" },
  stghg: { lr: "173.10", lgbl: "2004.032" },
};

/**
 * Words that show an article names other or older law on purpose: it repeals or amends it, or
 * carries out an EU act or a treaty whose articles it cites bare. Its references are not checked.
 */
const OTHER_LAW =
  /aufgehoben:|(?:sind|ist|wird|werden) aufgehoben|abgeändert|ausser Kraft|in der Fassung|\((?:EU|EG|EWG)\)|\d\/(?:EU|EG|EWG)\b|Richtlinie|Übereinkommen|Abkommen|Staatsvertrag|Zollvertrag/;
const OTHER_LAW_HEADING = /Aufhebung|Übergang|Abänderung|Änderung bisherigen/;
/** An act that carries out an EU act cites that act's articles bare throughout. */
const CARRIES_OUT = /\((?:EU|EG|EWG)\)|\d\/(?:EU|EG|EWG)\b/;

export function readActs(root: string): Act[] {
  const table = JSON.parse(readFileSync(join(root, "data/current-acts.json"), "utf8")) as {
    acts: { lr: string; lgbl: string; title: string; slug: string }[];
  };
  const bySlug = new Map(table.acts.map((a) => [a.slug, a]));
  const acts: Act[] = [];
  const base = join(root, "landesrecht");
  for (const group of readdirSync(base).sort()) {
    for (const slug of readdirSync(join(base, group)).sort()) {
      const dir = join(base, group, slug);
      if (!existsSync(join(dir, "README.md"))) continue;
      const known = bySlug.get(slug) ?? WITH_HISTORY[slug];
      if (!known) throw new Error(`${slug} is in no table of acts`);
      const title = readFileSync(join(dir, "README.md"), "utf8")
        .split("\n")[0]!
        .replace(/^#\s*/, "");
      const articles = new Map<string, ArticleShape>();
      for (const file of readdirSync(dir).sort()) {
        const text = file.startsWith("art-") ? readFileSync(join(dir, file), "utf8") : "";
        for (const number of articlesOfFile(file)) articles.set(number, readArticle(number, text));
      }
      acts.push({ lr: known.lr, lgbl: known.lgbl, title, articles });
    }
  }
  return acts;
}

export function readCorpus(root: string): Corpus {
  const acts = readActs(root);
  const byLgbl = new Map(acts.map((a) => [a.lgbl, a]));
  const byName = new Map<string, Act | null>();
  for (const act of acts)
    for (const name of namesOf(act.title)) byName.set(name, byName.has(name) ? null : act);
  const references: Reference[] = [];
  let unresolved = 0;
  for (const act of acts) {
    const seen = new Set<ArticleShape>();
    for (const [number, article] of act.articles) {
      if (seen.has(article)) continue;
      seen.add(article);
      const elsewhere =
        OTHER_LAW.test(article.text) ||
        OTHER_LAW_HEADING.test(article.heading) ||
        CARRIES_OUT.test(act.title);
      for (const c of citationsOf(article.text)) {
        const target =
          c.act?.kind === "self"
            ? act
            : c.act?.kind === "lgbl"
              ? byLgbl.get(c.act.value)
              : c.act?.kind === "name"
                ? byName.get(c.act.value)
                : null;
        if (elsewhere || !target || target.articles.size === 0) {
          unresolved += c.targets.length;
          continue;
        }
        const context = article.text
          .slice(Math.max(0, c.at - 220), c.at + c.words.length + 160)
          .replace(/\s+/g, " ")
          .trim();
        for (const t of c.targets.map((x) => asArticle(target.articles, x)))
          references.push({
            from: { lr: act.lr, article: number },
            to: { lr: target.lr, ...t },
            words: c.words.replace(/\s+/g, " "),
            context,
            fault: faultOf(target.articles, t),
          });
      }
    }
  }
  return { acts, references, unresolved };
}
