import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";
import { governmentOf } from "@/lib/government/governments";
import { movesHref } from "@/lib/places/place-href";

type Params = Promise<{ locale: string; place: string }>;

/**
 * Where a government's moves page used to be. Moves are shown for every place
 * that has them, at the place's own address (/places/moves/…); a link kept
 * from before lands there.
 */
export default async function WhoMovesPage({ params }: { params: Params }) {
  const { locale, place } = await params;
  const government = governmentOf(place);
  if (!government) notFound();
  redirect({ href: movesHref(government.path), locale: toLocale(locale) });
}
