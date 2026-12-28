/**
 * What somebody wants with a certificate, in their own words: the form a model
 * fills from it, and what the words alone say when no model answers. Who a
 * person is, is never asked of a model.
 */
import type { FormTarget } from "@bitbaum/ai-kit/forms";

export const WISHES = ["check", "get", "give"] as const;
export type WishKind = (typeof WISHES)[number];
export interface Wish {
  want: WishKind;
  code?: string;
  what?: string;
  asks?: string;
  price?: string;
}
export const isWish = (v: unknown): v is WishKind => WISHES.includes(v as WishKind);

export const CERTIFICATE_FORM: FormTarget = {
  key: "certificate-wish",
  name: "What a person wants with a certificate",
  fields: [
    {
      name: "want",
      label: "What they want",
      type: "select",
      required: true,
      options: [
        { value: "check", label: "Check a certificate" },
        { value: "get", label: "Get a certificate" },
        { value: "give", label: "Give certificates to others" },
      ],
      hint: "check: they hold a certificate or a code and want to know whether it is real; get: they want one for themselves; give: they test, teach or inspect others and want to give certificates",
    },
    {
      name: "code",
      label: "Code",
      type: "text",
      maxLength: 20,
      hint: "Only the eight letters and digits of a certificate, if they said them",
    },
    {
      name: "what",
      label: "What the certificate is for",
      type: "text",
      maxLength: 120,
      hint: "In a few plain words and in the person's own language, such as: Painting walls",
    },
    {
      name: "asks",
      label: "What a person must show",
      type: "textarea",
      maxLength: 1200,
      hint: "Only for give, and only what they said: one thing on each line, short, in their own language",
    },
    {
      name: "price",
      label: "Price",
      type: "text",
      maxLength: 120,
      hint: "Only if they said what it costs, with the currency",
    },
  ],
  instructions: [
    "The person may write in any language, with mistakes, or in fragments of speech.",
    "Use only what they said. Leave every other field empty. Never write a person's name.",
  ],
};

/** Papers of the state that are also called certificates: another part of the site has them. */
const CIVIL =
  /birth|marriage|death|famil|origin|residen|medical|health|criminal|naissance|mariage|décès|médical|nascita|matrimonio|morte|medico|рожден|брак|смерт|出生|结婚|死亡|婚姻|결혼|출생/iu;
const PAPER = /certif|zertifi|сертификат|认证|认定|認定|인증|자격증/iu;
const GIVE =
  /\b(give|issue|hand out|certify|certifying)\b|ausstell|vergeb|zertifizier|délivrer|donner|certifier|rilasci|dare|certificare|выда|颁发|发证|発行|発行したい|발급/iu;
const CHECK =
  /\b(real|genuine|valid|fake|check|verify)\b|echt|gültig|gefälscht|prüf|überprüf|vrai|valable|faux|vérifi|vero|valido|falso|verific|настоящ|подлин|провер|真|伪|验证|本物|確認|진짜|확인/iu;
/** "Give me one" is somebody who wants one. */
const TO_ME = /\b(give|issue) (me|us)\b/iu;
/** Told by the words alone. Null where they are not about certificates of this kind. */
export function wishIn(words: string): WishKind | null {
  if (!PAPER.test(words) || CIVIL.test(words)) return null;
  return GIVE.test(words) && !TO_ME.test(words) ? "give" : CHECK.test(words) ? "check" : "get";
}

export const CERTIFICATES_PATH = "/certificates";
export const wishPath = ({ want, code, what }: Wish): string =>
  want === "check"
    ? `${CERTIFICATES_PATH}/${code ?? "check"}`
    : want === "get" && what
      ? `${CERTIFICATES_PATH}/get?q=${encodeURIComponent(what)}`
      : `${CERTIFICATES_PATH}/${want}`;
