/**
 * What a profile may be called and say. Pure and free of the database, so the
 * form and the server hold a name to the same rules.
 */
import { brand } from "@/lib/brand/brand";

export const NAME_MAX = 60;
export const BIO_MAX = 500;
export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;
export const PROFILE_PLACES_MAX = 12;

/** Addresses that would speak for the site or for an office. */
const RESERVED = new Set([
  brand.name.toLowerCase(),
  "admin",
  "administrator",
  "anonymous",
  "government",
  "moderator",
  "new",
  "official",
  "parliament",
  "staff",
  "support",
  "system",
]);

/**
 * One line of visible text: control and invisible characters out (they can
 * reverse a line or make two names look alike), spaces single.
 */
const line = (text: string) =>
  text
    .normalize("NFKC")
    // The two joiners stay: Persian and Indic names are spelt with them.
    .replace(/[\p{Cc}\p{Co}\p{Cn}]|(?![\u200c\u200d])\p{Cf}/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();

/** The name as it will be shown, or null when there is none to show. */
export function cleanName(text: string): string | null {
  const name = line(text);
  return /[\p{L}\p{N}]/u.test(name) && [...name].length <= NAME_MAX ? name : null;
}

/** The words about oneself, paragraphs kept; null when too long. */
export function cleanBio(text: string): string | null {
  const bio = text
    .split(/\r?\n/)
    .map(line)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return [...bio].length <= BIO_MAX ? bio : null;
}

export type HandleProblem = "handleShape" | "handleReserved";

/** Lower-case letters, digits and single hyphens, so an address reads one way only. */
export function handleProblem(handle: string): HandleProblem | null {
  if (
    handle.length < HANDLE_MIN ||
    handle.length > HANDLE_MAX ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle)
  )
    return "handleShape";
  return RESERVED.has(handle) ? "handleReserved" : null;
}

/** An address made of a name, to start from: "Álvaro de Campos" gives alvaro-de-campos. */
export const handleFrom = (name: string): string =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, HANDLE_MAX)
    .replace(/-+$/, "");
