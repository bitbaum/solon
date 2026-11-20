"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { compareHref } from "@/lib/places/compare-view";
import { locationAllowed, placeHere, readPosition } from "./locate-here";

export interface PickerPlace {
  slugPath: string;
  name: string;
  levelName: string;
  /** The country down to the place itself; each is one tap away. */
  chain: { slugPath: string; name: string; levelName: string }[];
}

export interface Suggestion {
  slugPath: string;
  name: string;
}

interface ComparePickerProps {
  places: PickerPlace[];
  limit: number;
  /** The first place was guessed from the reader's languages, not from where they are. */
  guessed: boolean;
  suggestions: Suggestion[];
}

interface Hit {
  slugPath: string;
  name: string;
  levelName: string;
  parentName: string | null;
}

const RECENT_KEY = "solon.compare.recent";
const RECENT_KEPT = 8;
const DEBOUNCE_MS = 200;

/** What was compared before, as stored on this device; the server has none. */
const recentStore = {
  subscribe(changed: () => void) {
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  },
  read: () => {
    try {
      return localStorage.getItem(RECENT_KEY) ?? "[]";
    } catch {
      return "[]";
    }
  },
  server: () => "[]",
};

function parseRecent(stored: string): Suggestion[] {
  try {
    const raw = JSON.parse(stored) as unknown;
    return Array.isArray(raw)
      ? raw.filter(
          (r): r is Suggestion => typeof r?.slugPath === "string" && typeof r?.name === "string",
        )
      : [];
  } catch {
    return [];
  }
}

/** One row of choices that scrolls sideways rather than wrapping (fleet: one shape per kind). */
function ChoiceRow({
  label,
  items,
  onPick,
  addLabel,
}: {
  label: string;
  items: Suggestion[];
  onPick: (s: Suggestion) => void;
  addLabel: (name: string) => string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="mb-0 text-xs font-semibold uppercase tracking-caps text-fg-tertiary">{label}</p>
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {items.map((s) => (
          <li key={s.slugPath} className="shrink-0">
            <button
              type="button"
              onClick={() => onPick(s)}
              aria-label={addLabel(s.name)}
              className="btn-secondary min-h-11 whitespace-nowrap"
            >
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A place's levels in one row, the country first and the place itself chosen:
 * one tap compares at another level. The chosen one is scrolled into view, and
 * a name the row holds twice (Zürich the canton, Zürich the commune) says its level.
 */
function LevelRow({
  place,
  label,
  onPick,
}: {
  place: PickerPlace;
  label: string;
  onPick: (slugPath: string) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chosen = row.current?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (row.current && chosen) {
      row.current.scrollLeft = chosen.offsetLeft + chosen.offsetWidth - row.current.clientWidth + 8;
    }
  }, [place.slugPath]);
  const twice = (name: string) => place.chain.filter((l) => l.name === name).length > 1;
  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      className="flex overflow-x-auto rounded-control border border-default p-1"
    >
      {place.chain.map((level) => {
        const current = level.slugPath === place.slugPath;
        return (
          <button
            key={level.slugPath}
            type="button"
            aria-pressed={current}
            title={level.levelName}
            onClick={() => !current && onPick(level.slugPath)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-control px-3 text-sm font-semibold ${
              current ? "bg-accent text-on-accent" : "text-fg-primary hover:bg-surface-raised"
            }`}
          >
            {level.name}
            {twice(level.name) && (
              <span className={current ? "font-normal" : "font-normal text-fg-tertiary"}>
                {" "}
                ({level.levelName})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The places compared, at the top of /compare, and everything that changes
 * them without scrolling: remove a place, move it up or down a level in one
 * tap, add one from where you are, nearby, suggestions, what you compared
 * before or a search. Which places are compared stays in the link.
 */
export default function ComparePicker({ places, limit, guessed, suggestions }: ComparePickerProps) {
  const t = useTranslations("Places.compare.picker");
  const locale = useLocale();
  const router = useRouter();
  const searchId = useId();
  const paths = places.map((p) => p.slugPath);
  const full = places.length >= limit;

  const [adding, setAdding] = useState(places.length < 2);
  const [locating, setLocating] = useState<"idle" | "busy" | "failed">("idle");
  const [nearby, setNearby] = useState<Suggestion[]>([]);
  // Where the reader was found this visit: once it is compared, the button has done its job.
  const [hereAt, setHereAt] = useState<string | null>(null);
  const stored = useSyncExternalStore(recentStore.subscribe, recentStore.read, recentStore.server);
  const recent = useMemo(() => parseRecent(stored), [stored]);
  const [query, setQuery] = useState("");
  // Results with the words they answer, so a stale answer is never shown for new words.
  const [found, setFound] = useState<{ q: string; hits: Hit[] } | null>(null);
  const hits = found && found.q === query.trim() ? found.hits : null;
  const autoTried = useRef(false);

  const go = useCallback(
    (next: string[], replace = false) => {
      const href = compareHref([...new Set(next)].slice(0, limit));
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [limit, router],
  );

  // What was compared before, kept on this device only.
  useEffect(() => {
    const before = parseRecent(recentStore.read());
    const now = places.map((p) => ({ slugPath: p.slugPath, name: p.name }));
    const kept = [...now, ...before.filter((r) => !now.some((n) => n.slugPath === r.slugPath))];
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(kept.slice(0, RECENT_KEPT)));
    } catch {
      // Private mode or full storage: nothing is remembered, which is fine.
    }
  }, [places]);

  const locate = useCallback(
    async (silent: boolean) => {
      setLocating("busy");
      const position = await readPosition();
      const here = position ? await placeHere(position, locale).catch(() => null) : null;
      if (!here) {
        setLocating(silent ? "idle" : "failed");
        return;
      }
      setLocating("idle");
      setHereAt(here.slugPath);
      setNearby(here.nearby.filter((n) => !paths.includes(n.slugPath)));
      if (paths.includes(here.slugPath)) return;
      // A guess is replaced by where the reader is; otherwise where they are comes first.
      const rest = guessed ? paths.slice(1) : paths;
      if (!guessed && full) return;
      go([here.slugPath, ...rest], silent);
    },
    [locale, paths, guessed, full, go],
  );

  // Where the reader already allowed it, start from where they are without asking again.
  useEffect(() => {
    if (autoTried.current || !(guessed || places.length === 0)) return;
    autoTried.current = true;
    void locationAllowed().then((ok) => {
      if (ok) void locate(true);
    });
  }, [guessed, places.length, locate]);

  // Search as the reader types; the matching is Solon's place search.
  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/v1/places?${new URLSearchParams({ q, locale })}`, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : { places: [] }))
        .then((body: { places: Hit[] }) => setFound({ q, hits: body.places.slice(0, 8) }))
        .catch(() => undefined);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const add = (s: { slugPath: string }) => {
    setQuery("");
    go([...paths, s.slugPath]);
  };
  const notChosen = (list: Suggestion[]) => list.filter((s) => !paths.includes(s.slugPath));

  return (
    <section aria-label={t("label")} className="space-y-3">
      <ul className="grid gap-3 sm:grid-cols-2">
        {places.map((place, i) => (
          <li
            key={place.slugPath}
            className="min-w-0 space-y-2 rounded-surface border border-default bg-surface-base p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="mb-0 truncate font-semibold text-fg-primary">{place.name}</p>
                <p className="mb-0 text-sm text-fg-tertiary">{place.levelName}</p>
              </div>
              <button
                type="button"
                onClick={() => go(paths.filter((p) => p !== place.slugPath))}
                aria-label={t("remove", { place: place.name })}
                className="-mr-1 -mt-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-control text-fg-secondary hover:bg-surface-raised"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            {place.chain.length > 1 && (
              <LevelRow
                place={place}
                label={t("levels", { place: place.name })}
                onPick={(slugPath) => go(paths.map((p, j) => (j === i ? slugPath : p)))}
              />
            )}
            {i === 0 && guessed && (
              <p className="mb-0 text-sm text-fg-secondary">
                {t("guessed")}{" "}
                <button
                  type="button"
                  onClick={() => void locate(false)}
                  className="min-h-11 font-semibold text-fg-primary underline"
                >
                  {t("useLocation")}
                </button>
              </p>
            )}
          </li>
        ))}
        {!full && (
          <li>
            <button
              type="button"
              onClick={() => setAdding((a) => !a)}
              aria-expanded={adding}
              aria-controls={searchId}
              className="flex h-full min-h-16 w-full items-center justify-center gap-2 rounded-surface border border-dashed border-default p-3 font-semibold text-fg-primary hover:bg-surface-raised"
            >
              <span aria-hidden="true">+</span>
              {places.length === 0 ? t("addFirst") : t("add")}
            </button>
          </li>
        )}
      </ul>

      {full && <p className="mb-0 text-sm text-fg-secondary">{t("full", { limit })}</p>}

      {adding && !full && (
        <div
          id={searchId}
          className="space-y-4 rounded-surface border border-default bg-surface-raised p-4"
        >
          {!(hereAt && paths.includes(hereAt)) && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void locate(false)}
                disabled={locating === "busy"}
                className="btn-primary min-h-11"
              >
                {locating === "busy" ? t("locating") : t("here")}
              </button>
              <p className="mb-0 text-xs text-fg-tertiary">{t("privacy")}</p>
            </div>
          )}
          {locating === "failed" && (
            <p role="status" className="mb-0 text-sm text-fg-secondary">
              {t("locateFailed")}
            </p>
          )}

          <div className="space-y-2">
            <label
              htmlFor={`${searchId}-q`}
              className="block text-sm font-semibold text-fg-primary"
            >
              {t("searchLabel")}
            </label>
            <input
              id={`${searchId}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              autoComplete="off"
              className="field"
            />
            {hits && (
              <div aria-live="polite">
                {hits.length === 0 ? (
                  <p className="mb-0 text-sm text-fg-secondary">{t("noHits", { query })}</p>
                ) : (
                  <ul className="divide-y divide-default rounded-surface border border-default bg-surface-base">
                    {hits.map((hit) => {
                      const added = paths.includes(hit.slugPath);
                      return (
                        <li key={hit.slugPath}>
                          <button
                            type="button"
                            disabled={added}
                            onClick={() => add(hit)}
                            className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left hover:bg-surface-raised disabled:opacity-60"
                          >
                            <span className="min-w-0">
                              <span className="font-medium text-fg-primary">{hit.name}</span>{" "}
                              <span className="text-sm text-fg-tertiary">
                                {hit.parentName
                                  ? t("hitIn", { level: hit.levelName, parent: hit.parentName })
                                  : hit.levelName}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-fg-secondary">
                              {added ? t("added") : t("addShort")}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <ChoiceRow
            label={t("nearby")}
            items={notChosen(nearby)}
            onPick={add}
            addLabel={(place) => t("addNamed", { place })}
          />
          <ChoiceRow
            label={t("recent")}
            items={notChosen(recent)}
            onPick={add}
            addLabel={(place) => t("addNamed", { place })}
          />
          <ChoiceRow
            label={t("suggested")}
            items={notChosen(suggestions)}
            onPick={add}
            addLabel={(place) => t("addNamed", { place })}
          />
        </div>
      )}
    </section>
  );
}
