"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { BYOK_VENDORS } from "@bitbaum/ai-kit/byok";
import { useModelOptions, type ModelVendor } from "@bitbaum/chatkit/react";
import { useLocale, useTranslations } from "next-intl";
import { PRICING_HREF } from "@/lib/config/plans";

/**
 * Which model answers in Solon's chats: the button in the header, the sheet it
 * opens, and the line under an answer a free model wrote.
 *
 * All of it is `@bitbaum/chatkit`'s `useModelOptions`, as in the fleet's
 * other chats; the server reads what it sends with `@bitbaum/ai-kit/choice`
 * (lib/chat/model-choice.ts). Solon's own part is the words and this one
 * storage key, shared by every chat on the site so a key is connected once.
 *
 * The sheet offers all three ways: the free models, the reader's own key, and
 * Solon's own paid plan. That plan is not on sale yet (lib/config/plans.ts),
 * so its button leads to /pricing, where the price is shown and an address
 * can be left. Once it is sold, `active` says whether this reader holds it.
 */
const VENDORS: readonly ModelVendor[] = BYOK_VENDORS.map((v) => ({
  id: v.id,
  label: v.label,
  keyUrl: v.keyUrl,
  keyHint: v.keyHint,
  modelExample: v.modelExample,
}));

/** A free answer shorter than this is a quick fact; the line under it would be noise. */
const NUDGE_FROM_CHARS = 600;

/** `vendor/model:free` reads as `model`. The full id stays in the button's title. */
const shortModel = (id: string) => (id.split("/").pop() ?? id).replace(/:free$/, "");

/** What a transport keeps with an answer so the thread knows who wrote it. */
export type AnsweredBy = { model?: string; by?: "own" | "plan" | "free" };

export function useSolonModel() {
  const t = useTranslations("Chat.model");
  const locale = useLocale();
  const [served, setServed] = useState<string | null>(null);
  const labels = useMemo(
    () => ({
      title: t("title"),
      lead: t("lead"),
      close: t("close"),
      pickTitle: t("pickTitle"),
      pickHint: t("pickHint"),
      auto: t("auto"),
      autoHint: t("autoHint"),
      freeNote: t("freeNote"),
      answeredBy: t("answeredBy"),
      ownTitle: t("ownTitle"),
      vendor: t("vendor"),
      getKey: t("getKey"),
      key: t("key"),
      pasteHint: t("pasteHint"),
      checking: t("checking"),
      model: t("model"),
      strongest: t("strongest"),
      use: t("use"),
      connected: t("connected"),
      connectedWith: t("connectedWith"),
      failed: t("failed"),
      unreachable: t("unreachable"),
      vendorSaid: t("vendorSaid"),
      remove: t("remove"),
      safetyTitle: t("safetyTitle"),
      safetyBody: t("safetyBody"),
      planTitle: t("planTitle"),
      planBody: t("planBody"),
      planAction: t("planAction"),
    }),
    [t],
  );
  const model = useModelOptions({
    storageKey: "solon.model.v1",
    vendors: VENDORS,
    chipLabel: t("chip"),
    served,
    format: shortModel,
    plan: { href: `/${locale}${PRICING_HREF}` },
    labels,
  });
  const { nudge } = model;
  /** Under an answer: the way to a stronger model, when a free one wrote something long. */
  const footer = useCallback(
    (message: { content?: string } & AnsweredBy): ReactNode =>
      message.by === "free" && (message.content?.length ?? 0) >= NUDGE_FROM_CHARS
        ? nudge(t("nudge"), t("nudgeAction"))
        : null,
    [nudge, t],
  );
  return { ...model, footer, answered: setServed };
}
