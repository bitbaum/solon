"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Composer } from "@bitbaum/chatkit/react";
import { useChatLabels } from "@/components/chat/use-chat-labels";
import { Link } from "@/i18n/navigation";
import type { GovernmentFound } from "@/lib/government/zurich";
import OfficeList from "./office-list";
import { EventList, ProcessList } from "./process-list";
import { ServiceList } from "./service-list";

const EXAMPLES = ["moving", "rent", "childcare", "job", "dog"] as const;

/**
 * "What do you need?", typed or spoken, answered with the form, the task and
 * the office. A search over the authorities' own lists, so it answers at once
 * and never makes one up; the words go in the request's body and are not kept.
 */
export default function GovernmentFinder() {
  const t = useTranslations("Government");
  const locale = useLocale();
  const labels = useChatLabels();
  const [state, setState] = useState<
    { at: "start" | "busy" | "failed" } | { at: "found"; need: string; found: GovernmentFound }
  >({ at: "start" });
  const asked = useRef(0);

  async function find(text: string) {
    const need = text.trim().slice(0, 200);
    if (need.length < 2) return;
    const turn = ++asked.current;
    setState({ at: "busy" });
    try {
      const response = await fetch("/api/government/zurich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ need, locale }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const found = (await response.json()) as GovernmentFound;
      if (turn === asked.current) setState({ at: "found", need, found });
    } catch {
      if (turn === asked.current) setState({ at: "failed" });
    }
  }

  const found = state.at === "found" ? state.found : null;
  const nothing =
    found &&
    !found.events.length &&
    !found.tasks.length &&
    !found.services.length &&
    !found.offices.length;
  const heading = "font-semibold text-fg-primary";
  return (
    <div className="space-y-4" data-government-finder>
      <Composer
        ariaLabel={t("ask")}
        placeholder={t("example")}
        voice={{ transcribeUrl: "/api/transcribe" }}
        labels={labels.composer}
        onSend={(text) => {
          void find(text);
        }}
      />
      {state.at === "start" && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => void find(t(`examples.${key}`))}
              className="btn-secondary min-h-11"
            >
              {t(`examples.${key}`)}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite" className="space-y-6">
        {state.at === "busy" && <p className="text-sm text-fg-secondary">{t("searching")}</p>}
        {state.at === "failed" && <p className="text-sm text-fg-primary">{t("failed")}</p>}
        {state.at === "found" && (
          <h2 className="headline text-2xl text-fg-primary">{t("for", { need: state.need })}</h2>
        )}
        {nothing && <p className="text-fg-secondary">{t("nothing")}</p>}
        {found && found.tasks.length > 0 && (
          <section className="space-y-2">
            <h3 className={heading}>{t("tasks")}</h3>
            <ProcessList tasks={found.tasks} />
          </section>
        )}
        {found && found.events.length > 0 && (
          <section className="space-y-2">
            <h3 className={heading}>{t("events")}</h3>
            <EventList events={found.events} />
          </section>
        )}
        {found && found.services.length > 0 && (
          <section className="space-y-2">
            <h3 className={heading}>{t("services")}</h3>
            <ServiceList services={found.services} />
          </section>
        )}
        {found && found.offices.length > 0 && (
          <section className="space-y-2">
            <h3 className={heading}>{t("offices")}</h3>
            <OfficeList offices={found.offices} />
          </section>
        )}
        {found && (
          <p className="flex flex-wrap gap-x-5 text-sm">
            <Link href="/law/ask" className="inline-flex min-h-11 items-center underline">
              {t("askLaw")}
            </Link>
            <Link href="/change" className="inline-flex min-h-11 items-center underline">
              {t("changeRule")}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
