"use client";

import Disclosure from "@/components/ui/disclosure";
import PlacePicker, { type PickedPlace } from "./place-picker";
import LawLayers from "./law-layers";
import { placeHref } from "@/lib/places/place-href";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PlaceBrief } from "@/lib/places/place-brief";
import { readPlaces, toggleMyPlace, useMyPlacesText, type MyPlace } from "@/lib/places/my-places";

type Loaded = PlaceBrief | "loading" | "failed";
const label = "text-xs uppercase tracking-wider text-fg-tertiary";
const row = "flex min-h-11 flex-col justify-center py-2 hover:underline";

/** Everything new and relevant in the places a person marked, homes first. */
export default function MyPlacesList() {
  const t = useTranslations("MyPlaces");
  const text = useMyPlacesText();
  const places = useMemo(() => readPlaces(text), [text]);
  if (text === null) return <p className="text-fg-secondary">{t("loading")}</p>;
  // Picking a place a second time leaves it marked: this list only ever adds.
  const add = (kind: MyPlace["kind"]) => (picked: PickedPlace) => {
    if (places.find((p) => p.path === picked.path)?.kind !== kind)
      toggleMyPlace({ ...picked, kind });
  };
  if (places.length === 0) return <PlacePicker onPick={add("live")} />;
  return (
    <div className="space-y-6">
      {places.map((p) => (
        <PlaceCard key={p.path} place={p} />
      ))}
      <Disclosure title={t("add")}>
        <div className="space-y-3">
          <p className="font-medium text-fg-primary">{t("mark.live")}</p>
          <PlacePicker label={t("mark.live")} onPick={add("live")} />
        </div>
        <div className="space-y-3">
          <p className="font-medium text-fg-primary">{t("mark.follow")}</p>
          <PlacePicker label={t("mark.follow")} onPick={add("follow")} />
        </div>
      </Disclosure>
    </div>
  );
}

function PlaceCard({ place }: { place: MyPlace }) {
  const t = useTranslations("MyPlaces");
  const locale = useLocale();
  const [brief, setBrief] = useState<Loaded>("loading");
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ path: place.path, locale });
    fetch(`/api/v1/places/brief?${query}`, { signal: controller.signal })
      .then(async (r) => setBrief(r.ok ? ((await r.json()) as PlaceBrief) : "failed"))
      .catch(() => controller.signal.aborted || setBrief("failed"));
    return () => controller.abort();
  }, [place.path, locale]);
  const held = typeof brief === "string" ? null : brief;
  const day = (iso: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));

  return (
    <section
      className="space-y-5 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
      aria-label={held?.name ?? place.name}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className={label}>{t(`on.${place.kind}`)}</p>
          <h2 className="headline mt-1 text-2xl text-fg-primary">
            <Link href={placeHref(place.path)} className="hover:underline">
              {held?.name ?? place.name}
            </Link>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => toggleMyPlace(place)}
          className="min-h-11 text-sm text-fg-secondary underline"
        >
          {t("remove")}
        </button>
      </div>
      {brief === "loading" && <p className="text-sm text-fg-secondary">{t("loading")}</p>}
      {brief === "failed" && <p className="text-sm text-fg-secondary">{t("failed")}</p>}
      {held && (
        <>
          <div className="space-y-2">
            <h3 className={label}>{t("layers.title")}</h3>
            <LawLayers layers={held.layers} />
          </div>
          {held.figures.length > 0 && (
            <div className="space-y-3">
              {held.figuresOf !== held.name && <h3 className={label}>{held.figuresOf}</h3>}
              <dl className="grid gap-4 sm:grid-cols-3">
                {held.figures.map((f) => (
                  <div key={f.key} className="min-w-0">
                    <dt className="text-sm text-fg-secondary">{f.label}</dt>
                    <dd className="mt-1 text-xl font-semibold tabular-nums text-fg-primary">
                      <Link href={f.href} className="hover:underline">
                        {f.value}
                      </Link>{" "}
                      <span className="text-xs font-normal text-fg-tertiary">{f.year}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="min-w-0">
              <h3 className={label}>{t("changed")}</h3>
              {held.changes.length === 0 ? (
                <p className="mt-2 text-sm text-fg-secondary">{t("noChanges")}</p>
              ) : (
                <ul className="mt-1 divide-y divide-subtle">
                  {held.changes.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className={row}>
                        <span className="text-sm text-fg-primary [overflow-wrap:anywhere]">
                          {c.title}
                        </span>
                        <span className="text-xs text-fg-tertiary">{`${c.authority} · ${day(c.date)}`}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="min-w-0">
              <h3 className={label}>{t("proposed")}</h3>
              {held.proposals.length === 0 ? (
                <p className="mt-2 text-sm text-fg-secondary">{t("noProposals")}</p>
              ) : (
                <ul className="mt-1 divide-y divide-subtle">
                  {held.proposals.map((p) => (
                    <li key={p.href}>
                      <Link href={p.href} className={row}>
                        <span className="text-sm text-fg-primary [overflow-wrap:anywhere]">
                          {p.title}
                        </span>
                        <span className="text-xs text-fg-tertiary">
                          {t("supporters", { count: p.supporters })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
      <Link
        href={{ pathname: "/change", query: { in: place.path } }}
        className="btn-frame inline-flex w-full justify-center sm:w-auto"
      >
        {t("change")}
      </Link>
    </section>
  );
}
