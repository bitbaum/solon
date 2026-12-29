import type { ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import ThemedPhoto from "@/components/site/themed-photo";
import { PHOTOS } from "@/lib/content/photos";
import type { PlacePhoto } from "@/lib/places/place-photo";
import { photoUrl } from "@/lib/places/photo-store";

export interface PlaceHeroFact {
  label: string;
  value: string;
}

export interface PlaceHeroAction {
  href: string;
  label: string;
}

interface HeroProps {
  photo: PlacePhoto | null;
  /** Where the place sits: the trail of places above it. */
  trail: ReactNode;
  share: ReactNode;
  kicker: string;
  title: string;
  line?: string | null;
  facts: readonly PlaceHeroFact[];
  /** The page's one main action, and a quieter second one. */
  primary?: PlaceHeroAction | null;
  secondary?: PlaceHeroAction | null;
  /** "Photo: {author} · {license}", in the reader's language. */
  credit?: string;
  /**
   * "What do you need?": the question, its box, and the buttons beside it. With it the page opens
   * as the place's landing, and the facts and the law follow under the photograph.
   */
  ask?: { title: string; box: ReactNode; buttons: ReactNode };
}

function HeroFacts({ facts }: { facts: readonly PlaceHeroFact[] }) {
  return (
    <dl className="grid max-w-5xl grid-cols-2 gap-x-10 gap-y-4 sm:flex sm:flex-wrap">
      {facts.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="text-xs uppercase tracking-wider text-fg-tertiary">{f.label}</dt>
          <dd className="mt-1 text-lg text-fg-primary">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function HeroActions({ primary, secondary }: Pick<HeroProps, "primary" | "secondary">) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
      {primary && (
        <Link href={primary.href} className="btn-frame">
          {primary.label}
        </Link>
      )}
      {secondary && (
        <Link
          href={secondary.href}
          className="text-sm font-semibold text-fg-primary underline-offset-4 hover:underline"
        >
          {secondary.label} →
        </Link>
      )}
    </div>
  );
}

/**
 * The top of every place's page, the same for a country, a canton or a
 * proclaimed state: where it sits and the way to share it; what kind of place
 * it is, its name, one line about it and its headline facts; the main way into
 * its law. Over its photograph, the author and licence in the corner, when it
 * has one; on the plain dark surface when it has none, so a place that gains a
 * photograph changes nothing else.
 *
 * Always in the dark theme: a photograph is light or dark whatever the reader
 * chose, and the scrim carries the text.
 */
export default function PlaceHero({
  photo,
  trail,
  share,
  kicker,
  title,
  line,
  facts,
  primary,
  secondary,
  credit,
  ask,
}: HeroProps) {
  const height = ask
    ? "md:min-h-[calc(100svh-var(--public-nav-height))]"
    : !photo
      ? "min-h-[40svh]"
      : photo.shape === "banner"
        ? "min-h-[52svh]"
        : "min-h-[78svh]";
  // A long word is set smaller, so that a phone never breaks it.
  const longName = title.split(/[\s-]+/).some((word) => word.length > 10);
  const under = ask && (line || facts.length > 0 || primary || secondary);
  return (
    <>
      <section className={`relative flex overflow-hidden ${height}`}>
        <div className="dark absolute inset-0 bg-surface-page">
          {photo ? (
            <Image
              src={photoUrl(photo, 1920)}
              alt={title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: photo.position ?? "center 40%" }}
            />
          ) : (
            ask && (
              <ThemedPhoto
                photo={PHOTOS.earthAtNight}
                alwaysDark
                priority
                sizes="100vw"
                position="center 70%"
              />
            )
          )}
          <div className="scrim-strong absolute inset-0" aria-hidden="true" />
        </div>
        <div
          className={`section-shell relative flex w-full flex-col justify-between pt-6 md:gap-16 md:pb-16 ${ask ? "gap-6 pb-8" : "gap-16 pb-12"}`}
        >
          <div
            className={`dark flex items-center justify-between gap-4 ${trail ? "" : "max-md:absolute max-md:right-4 max-md:top-4"}`}
          >
            <div className="min-w-0">{trail}</div>
            <div className="shrink-0">{share}</div>
          </div>
          {ask ? (
            <div className="rise grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end xl:gap-24">
              {/* The box keeps the reader's own theme: an answer in it holds cards, fields and buttons. */}
              <div className="min-w-0 max-w-3xl">
                <div className="dark">
                  <div className={`kicker ${trail ? "" : "max-md:pr-16"}`}>{kicker}</div>
                  <h1
                    className={`headline-caps mt-2 break-words md:mt-4 text-fg-primary ${longName ? "text-3xl sm:text-5xl xl:text-7xl" : "text-5xl sm:text-6xl xl:text-8xl"}`}
                  >
                    {title}
                  </h1>
                  <p className="headline mt-1 text-2xl md:mt-3 md:text-3xl text-fg-primary sm:text-4xl">
                    {ask.title}
                  </p>
                </div>
                <div className="mt-5 md:mt-7">{ask.box}</div>
              </div>
              <div className="dark hidden lg:block">{ask.buttons}</div>
            </div>
          ) : (
            <div className="dark">
              <div className="kicker">{kicker}</div>
              <h1 className="headline mt-3 max-w-4xl text-4xl text-fg-primary sm:text-5xl lg:text-7xl">
                {title}
              </h1>
              {line && <p className="mt-4 max-w-2xl text-lg text-fg-secondary">{line}</p>}
              {facts.length > 0 && (
                <div className="mt-8">
                  <HeroFacts facts={facts} />
                </div>
              )}
              {(primary || secondary) && (
                <div className="mt-10">
                  <HeroActions primary={primary} secondary={secondary} />
                </div>
              )}
            </div>
          )}
        </div>
        {photo && credit && (
          <a
            href={photo.page}
            className="dark absolute bottom-2 right-3 max-w-[70%] truncate text-xs text-fg-tertiary hover:text-fg-secondary"
            rel="noopener noreferrer"
          >
            {credit}
          </a>
        )}
      </section>
      {/* On a phone the buttons follow the photograph: behind so many it would be stretched to a blur. */}
      {ask && <div className="section-shell pt-5 lg:hidden">{ask.buttons}</div>}
      {under && (
        <div className="section-shell space-y-8 pt-10">
          {line && <p className="max-w-2xl text-lg text-fg-secondary">{line}</p>}
          {facts.length > 0 && <HeroFacts facts={facts} />}
          {(primary || secondary) && <HeroActions primary={primary} secondary={secondary} />}
        </div>
      )}
    </>
  );
}
