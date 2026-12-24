"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localConversationStore } from "@bitbaum/chatkit";
import { ChatApp, Sheet } from "@bitbaum/chatkit/react";
import { chatComposer } from "@/components/chat/composer-config";
import { useChatLabels } from "@/components/chat/use-chat-labels";
import { brand } from "@/lib/brand/brand";
import { useSolonModel, type AnsweredBy } from "@/components/chat/use-solon-model";
import { Link, usePathname } from "@/i18n/navigation";
import { pageKind } from "@/lib/assistant/page";
import { assistantTransport } from "./assistant-transport";

const TOOLS = [
  "search_catalog",
  "read_series",
  "read_dimension",
  "read_method",
  "read_gaps",
  "search_law",
  "find_page",
  "change_routes",
  "web_search",
  "web_read",
] as const;
type Tool = (typeof TOOLS)[number];
const isTool = (name: string): name is Tool => (TOOLS as readonly string[]).includes(name);

/**
 * The assistant beside the page: chatkit's sheet with chatkit's chat in it, as
 * everywhere on the site. On a wide screen it stands at the edge so the figures
 * asked about stay in view; on a phone it is the whole screen.
 */
export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("Assistant");
  const locale = useLocale();
  const labels = useChatLabels();
  const kind = pageKind(usePathname());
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
        },
        locale,
        { fields, answered },
      ),
    [t, locale, fields, answered],
  );
  return (
    <div className="solon-assistant">
      <Sheet open={open} onClose={onClose} title={t("title")} closeLabel={t("close")}>
        <div className="solon-assistant-chat">
          <ChatApp
            name={brand.name}
            transport={transport}
            store={store}
            rememberKey="solon-assistant:open"
            fill="parent"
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
            composer={chatComposer(labels)}
            headerEnd={model.chip}
            thread={{
              labels: labels.thread,
              share: { title: brand.name },
              renderFooter: (m) => model.footer(m as AnsweredBy & { content?: string }),
              renderLink: ({ href, internal, className, children }) =>
                internal ? (
                  <Link href={href} className={className} onClick={onClose}>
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
        </div>
      </Sheet>
      {model.sheet}
    </div>
  );
}
