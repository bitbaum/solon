"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { DealingCard } from "@/lib/assistant/events";

/** Under an answer: the pages it rests on, where the thing is done from the first step to the form. */
export default function DealingCards({
  cards,
  onFollow,
}: {
  cards: readonly DealingCard[];
  onFollow: () => void;
}) {
  const t = useTranslations("Assistant");
  return (
    <section className="space-y-2 py-2" aria-label={t("cards")}>
      <p className="text-sm text-fg-secondary">{t("cards")}</p>
      <ul className="space-y-2">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              onClick={onFollow}
              className="flex min-h-14 items-center justify-between gap-3 rounded-surface border border-default bg-surface-base px-4 py-2 hover:border-strong"
            >
              <span className="min-w-0">
                <span className="block font-semibold text-fg-primary">{card.title}</span>
                {card.detail && (
                  <span className="block text-sm text-fg-secondary">{card.detail}</span>
                )}
              </span>
              <span aria-hidden="true" className="text-fg-tertiary">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
