"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localConversationStore, type Attachment } from "@bitbaum/chatkit";
import { ChatApp } from "@bitbaum/chatkit/react";
import { useAssistantComposer } from "@/components/chat/use-assistant-composer";
import { useChatLabels } from "@/components/chat/use-chat-labels";
import { brand } from "@/lib/brand/brand";
import { useSolonModel, type AnsweredBy } from "@/components/chat/use-solon-model";
import { Link, usePathname } from "@/i18n/navigation";
import { pageKind } from "@/lib/assistant/page";
import { assistantTransport, currentPage, type WithCards } from "./assistant-transport";
import ReadyMessage from "@/components/government/ready-message";
import DealingCards from "./dealing-cards";

const TOOLS = [
  "search_catalog",
  "read_series",
  "read_dimension",
  "read_method",
  "read_gaps",
  "search_law",
  "dealings",
  "offices",
  "find_page",
  "change_routes",
  "web_search",
  "web_read",
] as const;
type Tool = (typeof TOOLS)[number];
const isTool = (name: string): name is Tool => (TOOLS as readonly string[]).includes(name);

/** What the reader said before the chat was there (the box on /government/<place>). */
export interface FirstMessage {
  text: string;
  attachments?: Attachment[];
}

/**
 * The assistant's chat, the same in the corner of every page and on the
 * Zürich page itself: one conversation store, one composer (voice, photos,
 * PDFs), one way to show what an answer rests on.
 */
export default function AssistantChat({
  first,
  about,
  onFollow,
}: {
  first?: FirstMessage;
  /** The page whose matters are asked about, where that is not the one the reader is on. */
  about?: string;
  /** A link of the chat was followed. */
  onFollow: () => void;
}) {
  const t = useTranslations("Assistant");
  const locale = useLocale();
  const labels = useChatLabels();
  const composer = useAssistantComposer();
  const path = usePathname();
  const kind = pageKind(about ?? path);
  const store = useMemo(() => localConversationStore({ key: "solon-assistant" }), []);
  const model = useSolonModel();
  const { fields, answered } = model;
  const transport = useMemo(
    () =>
      assistantTransport(
        {
          step: (step) => t(`steps.${step}`),
          tool: (name, detail) => {
            const label = isTool(name) ? t(`tools.${name}`) : t("tools.other");
            return detail ? t("toolDetail", { tool: label, detail }) : label;
          },
          failed: t("failed"),
          rateLimited: t("rateLimited"),
          unavailable: t("unavailable"),
          unverified: t("unverified"),
          written: t("written"),
          drafting: t("drafting"),
          closest: t("closest"),
          picture: t("picture"),
        },
        locale,
        { fields, answered },
        about ? () => ({ path: about, search: "" }) : currentPage,
      ),
    [t, locale, fields, answered, about],
  );
  return (
    <>
      <ChatApp
        name={brand.name}
        transport={transport}
        store={store}
        rememberKey="solon-assistant:open"
        fill="parent"
        talk={{ labels: labels.talk }}
        initialMessage={first ?? null}
        locale={locale}
        railQuery="not all"
        temporaryChats={false}
        starters={[
          t(`starters.${kind}.one`, { brand: brand.name }),
          t(`starters.${kind}.two`, { brand: brand.name }),
          t(`starters.${kind}.three`, { brand: brand.name }),
        ]}
        startersTitle={t("startersTitle")}
        placeholder={t("placeholder")}
        composer={composer}
        headerEnd={model.chip}
        thread={{
          labels: labels.thread,
          // An answer arrives whole and is read from its first words.
          readFromQuestion: true,
          share: { title: brand.name },
          // What can be pressed comes before what can be read.
          renderBefore: (m) => {
            const { cards, cardsFirst } = m as WithCards;
            return cards && cardsFirst ? <DealingCards cards={cards} onFollow={onFollow} /> : null;
          },
          renderFooter: (m) => {
            const { cards, cardsFirst, ready, said } = m as WithCards;
            return (
              <>
                {ready && <ReadyMessage ready={ready} said={said} />}
                {cards && cards.length > 0 && !cardsFirst && (
                  <DealingCards cards={cards} onFollow={onFollow} />
                )}
                {model.footer(m as AnsweredBy & { content?: string })}
              </>
            );
          },
          renderLink: ({ href, internal, className, children }) =>
            internal ? (
              <Link href={href} className={className} onClick={onFollow}>
                {children}
              </Link>
            ) : (
              <a href={href} className={className} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
        }}
        labels={labels.app}
        footnote={
          kind === "site"
            ? t("footnotePrivate", { brand: brand.name })
            : t("footnote", { brand: brand.name })
        }
      />
      {model.sheet}
    </>
  );
}
