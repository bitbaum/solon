"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { TextBox } from "@/components/chat/text-box";
import { toggleMyPlace } from "@/lib/places/my-places";

interface Hit {
  canonicalPath: string;
  name: string;
  levelName: string;
  parentName: string | null;
}

/**
 * "Where do you live?", answered on the spot: a name or a postcode, then one tap. The choice
 * stays in this browser (my-places.ts); only the words searched for are sent. `nested` inside
 * another form, where a form of its own is not allowed.
 */
export default function HomeSearch({ nested = false }: { nested?: boolean }) {
  const t = useTranslations("MyPlaces");
  const locale = useLocale();
  const [words, setWords] = useState("");
  const [found, setFound] = useState<readonly Hit[] | "loading" | "failed" | null>(null);

  const search = async () => {
    const q = words.trim();
    if (!q) return;
    setFound("loading");
    try {
      const answer = await fetch(`/api/v1/places?${new URLSearchParams({ q, locale })}`);
      if (!answer.ok) throw new Error(String(answer.status));
      setFound(((await answer.json()) as { places: Hit[] }).places.slice(0, 8));
    } catch {
      setFound("failed");
    }
  };
  const mark = (hit: Hit, kind: "live" | "follow") => {
    toggleMyPlace({ path: hit.canonicalPath, name: hit.name, kind });
    setWords("");
    setFound(null);
  };

  const line = (
    <div className="flex items-end gap-2">
      <TextBox
        id={nested ? "home-search-nested" : "home-search"}
        label={t("where")}
        multiline={false}
        value={words}
        onValueChange={setWords}
        maxLength={100}
        placeholder={t("whereExample")}
        className="min-w-0 flex-1"
      />
      <button
        type={nested ? "button" : "submit"}
        onClick={nested ? () => void search() : undefined}
        className={`${nested ? "btn-secondary" : "btn-primary"} min-h-11`}
      >
        {t("search")}
      </button>
    </div>
  );
  return (
    <div className="space-y-4">
      {nested ? (
        line
      ) : (
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            void search();
          }}
        >
          {line}
        </form>
      )}
      <div role="status" className="text-sm text-fg-secondary empty:hidden">
        {found === "loading" && t("loading")}
        {found === "failed" && t("failed")}
        {Array.isArray(found) && found.length === 0 && t("notFound")}
      </div>
      {Array.isArray(found) && found.length > 0 && (
        <ul className="divide-y divide-default overflow-hidden rounded-surface border border-default bg-surface-base">
          {(found as readonly Hit[]).map((hit) => (
            <li
              key={hit.canonicalPath}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
            >
              <span className="min-w-0">
                <span className="block font-medium text-fg-primary">{hit.name}</span>
                <span className="block text-sm text-fg-tertiary">
                  {[hit.levelName, hit.parentName].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="flex gap-2">
                {(["live", "follow"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => mark(hit, kind)}
                    className="btn-secondary min-h-11"
                  >
                    {t(`mark.${kind}`)}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
