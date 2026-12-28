/** An office's page as `states` reads it. Apart from watch.ts, which every page of a dealing loads. */
import { comparable } from "@/lib/statistics/verify-sources";
import { digits, IN_SCRIPTS, plain, UNIT, WORDS } from "./watch";

const text = (raw: string, contentType: string): string =>
  comparable(
    plain(raw.replace(/&shy;|&#173;/g, "").replace(/&nbsp;|&#160;|&#8217;|&rsquo;/g, "'")),
    contentType,
  ).replace(
    new RegExp(`(${WORDS.join("|")})(?:e[mnrs]?)?(?=(?:arbeits|kalender|werk)?(?:${UNIT}))`, "g"),
    (word) => digits(word),
  );

/** What a page builds itself from in the browser: some offices send their text only there. */
const inScripts = (raw: string): string =>
  [...raw.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1]!)
    .filter((script) => /franken|chf|fr\.|tagen|monate|jahre/i.test(script))
    .join(" ")
    .replace(/\\u([0-9a-f]{4})/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/\\[nrt]/g, " ")
    .replace(/<[^>]+>/g, " ");

/** A page's text as the facts are looked for in it, then what its scripts hold. */
export const readable = (raw: string, contentType = ""): string => {
  const scripts = inScripts(raw);
  return text(raw, contentType) + (scripts ? IN_SCRIPTS + text(scripts, "") : "");
};
