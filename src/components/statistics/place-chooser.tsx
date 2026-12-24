"use client";

import { createSearch } from "@bitbaum/searchkit";
import { Highlight } from "@bitbaum/searchkit/react";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "@/i18n/navigation";

export interface ChooserOption {
  code: string;
  name: string;
  /** Where choosing it leads, without the locale. */
  href: string;
}

interface PlaceChooserProps {
  options: ChooserOption[];
  /** The place shown now, or null where the page shows all of them. */
  chosen: string | null;
  /** The parameter the plain form sends, for a reader without JavaScript. */
  name: string;
  /** Further parameters that form carries along. */
  keep?: [string, string][];
  texts: { label: string; show: string; placeholder: string; none: string; all?: string };
}

const SHOWN = 8;
const never = () => () => undefined;

/**
 * The place a statistics page is read for: type a few letters, pick it, and the page opens on
 * it. Misspellings are forgiven (searchkit). Until the page has loaded its script, and without
 * any, the same choice is a plain list and a button.
 */
export default function PlaceChooser({
  options,
  chosen,
  name,
  keep = [],
  texts,
}: PlaceChooserProps) {
  const id = useId();
  const router = useRouter();
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const current = options.find((o) => o.code === chosen)?.name ?? "";
  // null: nothing is being typed, so the box names the place shown.
  const [text, setText] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const index = useMemo(
    () => createSearch(options, { fields: [{ name: "name", get: (o) => o.name }] }),
    [options],
  );

  if (!ready) {
    return (
      <form method="get" className="flex flex-wrap items-end gap-3">
        {keep.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-fg-secondary sm:max-w-sm">
          {texts.label}
          <select name={name} defaultValue={chosen ?? ""} className="field min-h-11">
            {texts.all && <option value="">{texts.all}</option>}
            {options.map((o) => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-secondary min-h-11">
          {texts.show}
        </button>
      </form>
    );
  }

  const query = text?.trim() ?? "";
  const hits =
    query === ""
      ? []
      : index.search(query, { limit: SHOWN }).map((h) => ({
          option: h.item,
          ranges: h.matches.name ?? [],
        }));
  const open = query !== "";
  const listId = `${id}-list`;
  const go = (option: ChooserOption | undefined) => {
    if (!option) return;
    setText(null);
    router.push(option.href, { scroll: false });
  };

  return (
    <div className="relative w-full sm:max-w-sm">
      <label htmlFor={`${id}-input`} className="block text-sm text-fg-secondary">
        {texts.label}
      </label>
      <input
        id={`${id}-input`}
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && hits[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        value={text ?? current}
        placeholder={texts.placeholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value);
          setActive(0);
        }}
        onBlur={() => setText(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, hits.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(hits[active]?.option);
          } else if (e.key === "Escape") {
            setText(null);
          }
        }}
        className="field mt-1 min-h-11"
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={texts.label}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-96 overflow-y-auto rounded-surface border border-default bg-surface-overlay py-1"
        >
          {hits.length === 0 ? (
            <li role="presentation" className="px-4 py-3 text-sm text-fg-tertiary">
              {texts.none}
            </li>
          ) : (
            hits.map(({ option, ranges }, i) => (
              <li
                key={option.code}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(option)}
                className={`flex min-h-11 cursor-pointer items-center px-4 text-fg-primary ${
                  i === active ? "bg-surface-raised" : ""
                }`}
              >
                <span>
                  <Highlight
                    text={option.name}
                    ranges={ranges}
                    markClassName="bg-transparent font-semibold text-fg-primary"
                  />
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
