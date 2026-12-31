import type { ModelText } from "./types";

/**
 * The empty act. A law written from nothing is a draft made from this act:
 * every provision of it is an insertion, so it needs no mechanism of its own.
 */
export const BLANK: ModelText = {
  ref: "blank",
  authority: "models",
  kind: "statute",
  lang: "en",
  title: "A new law",
  summary: {
    en: "An empty text. Every article is yours to write.",
    de: "Ein leerer Text. Jeden Artikel schreiben Sie selbst.",
    fr: "Un texte vide. Chaque article est à écrire par vous.",
    it: "Un testo vuoto. Ogni articolo lo scrive lei.",
    ru: "Пустой текст. Каждую статью пишете вы.",
    zh: "空白文本。每一条都由您来写。",
    ja: "空の条文です。すべての条をご自身で書きます。",
    ko: "빈 조문입니다. 모든 조항을 직접 씁니다.",
  },
  author: {
    en: "Nobody: it holds no words.",
    de: "Niemand: Er enthält keine Worte.",
    fr: "Personne : il ne contient aucun mot.",
    it: "Nessuno: non contiene parole.",
    ru: "Никто: в нём нет ни слова.",
    zh: "无人：其中没有任何文字。",
    ja: "誰でもありません。文言は一つもありません。",
    ko: "없음: 아무 글도 담겨 있지 않습니다.",
  },
  funding: {
    en: "Nobody paid for it.",
    de: "Niemand hat dafür bezahlt.",
    fr: "Personne ne l’a financé.",
    it: "Nessuno lo ha finanziato.",
    ru: "Его никто не оплачивал.",
    zh: "无人为其付费。",
    ja: "誰も費用を出していません。",
    ko: "누구도 비용을 내지 않았습니다.",
  },
  review: {
    en: "There is nothing to review.",
    de: "Es gibt nichts zu prüfen.",
    fr: "Il n’y a rien à relire.",
    it: "Non c’è nulla da rivedere.",
    ru: "Проверять нечего.",
    zh: "没有可审阅的内容。",
    ja: "確認する内容はありません。",
    ko: "검토할 내용이 없습니다.",
  },
  written: "2026-12-31",
  licenceSpdx: "CC0-1.0",
  provisions: [],
};
