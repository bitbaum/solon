"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Highlight, useSearchAsYouType } from "@bitbaum/searchkit/react";
import { placeHere, readPosition } from "@/components/places/locate-here";

export interface PickedPlace {
  path: string;
  name: string;
}
interface Hit extends PickedPlace {
  detail: string;
}
/** A place the page knows by its names, shown before what the search finds. */
export interface KnownPlace extends Hit {
  words: readonly string[];
}

const SHOWN = 6;

async function find(q: string, locale: string, signal: AbortSignal): Promise<Hit[]> {
  const answer = await fetch(`/api/v1/places?${new URLSearchParams({ q, locale })}`, { signal });
  if (!answer.ok) throw new Error(String(answer.status));
  const { places } = (await answer.json()) as {
    places: { canonicalPath: string; name: string; levelName: string; parentName: string | null }[];
  };
  return places.slice(0, SHOWN).map((p) => ({
    path: p.canonicalPath,
    name: p.name,
    detail: [p.levelName, p.parentName].filter(Boolean).join(" · "),
  }));
}

/**
 * Picks one place: the names appear while one is typed and a tap takes it, or
 * the device says where it is (the position stays on the device, see
 * locate-here.ts). One frame, no button to press and no microphone: a town's
 * name is one word.
 */
export default function PlacePicker({
  onPick,
  label,
  autoFocus = false,
  known = [],
}: {
  onPick: (place: PickedPlace) => void;
  label?: string;
  autoFocus?: boolean;
  known?: readonly KnownPlace[];
}) {
  const t = useTranslations("Wish.place");
  const locale = useLocale();
  const id = useId();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const [here, setHere] = useState<"looking" | "none" | null>(null);
  const typed = text.trim();
  const { results, loading, error } = useSearchAsYouType(
    typed,
    (q, signal) => find(q, locale, signal),
    { debounceMs: 150, minLength: 2 },
  );
  const hits =
    typed.length >= 2
      ? [
          ...known.filter((k) => k.words.some((w) => w.startsWith(typed.toLowerCase()))),
          ...(results ?? []),
        ]
      : [];
  const at = Math.min(active, Math.max(hits.length - 1, 0));

  const whereIAm = async () => {
    setHere("looking");
    try {
      const position = await readPosition();
      const found = position && (await placeHere(position, locale));
      const answer =
        found &&
        (await fetch(
          `/api/v1/places/brief?${new URLSearchParams({ path: found.slugPath, locale })}`,
        ));
      if (!answer || !answer.ok) return setHere("none");
      const { path, name } = (await answer.json()) as PickedPlace;
      setHere(null);
      onPick({ path, name });
    } catch {
      setHere("none");
    }
  };

  const row = "flex min-h-12 w-full flex-col justify-center px-4 py-2 text-left";
  const note =
    here === "looking"
      ? t("looking")
      : here === "none"
        ? t("noPosition")
        : error
          ? t("failed")
          : typed.length >= 2 && results && !loading && hits.length === 0
            ? t("notFound")
            : null;
  return (
    <div className="overflow-hidden rounded-surface border border-default bg-surface-base focus-within:border-accent">
      <input
        type="text"
        role="combobox"
        aria-label={label ?? t("label")}
        aria-expanded={hits.length > 0}
        aria-controls={`${id}-hits`}
        aria-activedescendant={hits.length > 0 ? `${id}-${at}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        autoFocus={autoFocus}
        value={text}
        maxLength={100}
        placeholder={t("example")}
        onChange={(event) => {
          setText(event.target.value);
          setActive(0);
          setHere(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive(Math.min(Math.max(at + step, 0), Math.max(hits.length - 1, 0)));
          } else if (event.key === "Enter") {
            // Never sends the form around it: Enter takes the place that is marked.
            event.preventDefault();
            if (hits[at]) onPick(hits[at]);
          }
        }}
        className="block min-h-12 w-full bg-transparent px-4 text-base text-fg-primary placeholder:text-fg-tertiary focus:outline-none"
      />
      {hits.length > 0 && (
        <ul id={`${id}-hits`} role="listbox" aria-label={label ?? t("label")}>
          {hits.map((hit, i) => (
            <li
              key={hit.path}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              onMouseEnter={() => setActive(i)}
              onClick={() => onPick(hit)}
              className={`${row} cursor-pointer border-t border-subtle ${i === at ? "bg-surface-raised" : ""}`}
            >
              <span className="font-medium text-fg-primary">
                <Highlight
                  text={hit.name}
                  query={typed}
                  markClassName="bg-transparent text-accent"
                />
              </span>
              <span className="text-sm text-fg-tertiary">{hit.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {typed.length < 2 && here !== "looking" && (
        <button
          type="button"
          onClick={() => void whereIAm()}
          className={`${row} border-t border-subtle text-sm font-medium text-fg-primary hover:bg-surface-raised`}
        >
          {t("here")}
        </button>
      )}
      <p
        role="status"
        className={`px-4 text-sm text-fg-secondary ${note ? "border-t border-subtle py-3" : ""}`}
      >
        {note}
      </p>
    </div>
  );
}
