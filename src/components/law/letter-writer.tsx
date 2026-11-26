// experience-exempt: name and address are kept on the device; dictation would send them to /api/transcribe
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { RouteOpenTo } from "@/lib/config/law/routes";
import {
  buildLetter,
  letterText,
  type LetterProposal,
  type LetterTemplate,
  type LetterWriter as Writer,
} from "@/lib/law/amend/letter";

export interface LetterRoute {
  key: string;
  name: string;
  openTo: RouteOpenTo;
  whoMaySign: string;
  template: LetterTemplate;
}

const card = "rounded-surface border border-default bg-surface-base p-5 sm:p-6";
const choice = (on: boolean) =>
  `flex min-h-11 cursor-pointer items-center justify-center rounded-control border px-3 text-center text-sm ${
    on ? "border-accent text-fg-primary" : "border-default text-fg-secondary"
  }`;

/** Today in the writer's own time zone, yyyy-mm-dd. */
const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/**
 * Write the letter that carries a proposal to the authority (ROADMAP
 * #law-handoff). The writer picks the route, says whether a route only voters
 * may take is open to them — if not, the one open to everyone is theirs, on
 * the same screen — types their name and address, and downloads the PDF to
 * print, sign and post.
 *
 * What they type lives in this component's state and nowhere else: it is not
 * sent to Solon, not stored in the browser, and gone when the page is closed.
 * The PDF is made here, in the browser.
 */
export default function LetterWriter({
  routes,
  initialRoute,
  proposal,
  place,
}: {
  routes: readonly LetterRoute[];
  initialRoute: string;
  proposal: LetterProposal;
  place: string;
}) {
  const t = useTranslations("Amend.letter");
  const [routeKey, setRouteKey] = useState(initialRoute);
  const [voter, setVoter] = useState<boolean | null>(null);
  const [addresseeKey, setAddresseeKey] = useState<string | null>(null);
  const [writer, setWriter] = useState<Writer>({ name: "", street: "", town: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const route = routes.find((r) => r.key === routeKey) ?? routes[0]!;
  const openToAll = routes.find((r) => r.openTo === "everyone");
  const needsVoter = route.openTo === "voters";
  const blocked = needsVoter && voter !== true;
  const addressee =
    route.template.addressees.find((a) => a.key === addresseeKey) ?? route.template.addressees[0]!;
  const complete = Boolean(writer.name.trim() && writer.street.trim() && writer.town.trim());

  const letter = useMemo(
    () => buildLetter({ template: route.template, addressee, writer, proposal, day: today() }),
    [route.template, addressee, writer, proposal],
  );

  const set = (field: keyof Writer) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setWriter((w) => ({ ...w, [field]: e.target.value }));

  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const { letterPdf } = await import("@/lib/law/amend/letter-pdf");
      const bytes = await letterPdf(letter, { title: letter.subject });
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = letter.fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const field = (key: keyof Writer, autoComplete: string, required = true) => (
    <label className="flex flex-col gap-1 text-sm text-fg-secondary">
      {t(`field.${key}`)}
      <input
        type={key === "email" ? "email" : "text"}
        value={writer[key] ?? ""}
        onChange={set(key)}
        autoComplete={autoComplete}
        required={required}
        maxLength={200}
        className="field min-h-11"
      />
    </label>
  );

  return (
    <div className="space-y-8">
      <section className="space-y-3" aria-labelledby="letter-route">
        <h2 id="letter-route" className="headline text-2xl text-fg-primary">
          {t("which")}
        </h2>
        <div
          className={`grid gap-2 ${routes.length > 1 ? "sm:grid-cols-2" : ""}`}
          role="radiogroup"
          aria-labelledby="letter-route"
        >
          {routes.map((r) => (
            <label key={r.key} className={choice(r.key === route.key)}>
              <input
                type="radio"
                className="sr-only"
                name="letter-route"
                checked={r.key === route.key}
                onChange={() => {
                  setRouteKey(r.key);
                  setAddresseeKey(null);
                }}
              />
              {r.name}
            </label>
          ))}
        </div>
        <p className="text-sm text-fg-secondary">{route.whoMaySign}</p>

        {needsVoter && (
          <fieldset className={`${card} space-y-3`}>
            <legend className="sr-only">{t("voterQuestion", { place })}</legend>
            <p className="text-fg-primary">{t("voterQuestion", { place })}</p>
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {([true, false] as const).map((answer) => (
                <label key={String(answer)} className={choice(voter === answer)}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="letter-voter"
                    checked={voter === answer}
                    onChange={() => setVoter(answer)}
                  />
                  {answer ? t("yes") : t("no")}
                </label>
              ))}
            </div>
            {voter === false && openToAll && (
              <div className="space-y-3">
                <p className="text-sm text-fg-secondary">
                  {t("notOpen", { route: route.name, other: openToAll.name })}
                </p>
                <button
                  type="button"
                  className="btn-frame w-full sm:w-auto"
                  onClick={() => {
                    setRouteKey(openToAll.key);
                    setAddresseeKey(null);
                  }}
                >
                  {t("switchTo", { route: openToAll.name })}
                </button>
              </div>
            )}
          </fieldset>
        )}

        {route.template.addressees.length > 1 && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-fg-primary">{t("to")}</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              {route.template.addressees.map((a) => (
                <label key={a.key} className={choice(a.key === addressee.key)}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="letter-addressee"
                    checked={a.key === addressee.key}
                    onChange={() => setAddresseeKey(a.key)}
                  />
                  {a.lines[0]}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="letter-you">
        <h2 id="letter-you" className="headline text-2xl text-fg-primary">
          {t("you")}
        </h2>
        <p className="text-sm text-fg-secondary">{t("private")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {field("name", "name")}
          {field("street", "street-address")}
          {field("town", "address-level2")}
          {field("email", "email", false)}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="letter-preview">
        <h2 id="letter-preview" className="headline text-2xl text-fg-primary">
          {t("preview")}
        </h2>
        <pre className={`${card} whitespace-pre-wrap font-sans text-sm text-fg-primary`}>
          {letterText(letter)}
        </pre>
        <p className="text-xs text-fg-tertiary">
          {t("addressSource")}{" "}
          <a href={addressee.source.url} className="underline" rel="noopener">
            {addressee.source.url}
          </a>
        </p>
      </section>

      <section className="space-y-3">
        <button
          type="button"
          onClick={download}
          disabled={busy || blocked || !complete}
          className="btn-primary w-full sm:w-auto"
        >
          {t("download")}
        </button>
        {blocked && <p className="text-sm text-fg-secondary">{t("answerFirst")}</p>}
        {!blocked && !complete && <p className="text-sm text-fg-secondary">{t("fillFirst")}</p>}
        {failed && (
          <p role="alert" className="text-sm text-fg-primary">
            {t("failed")}
          </p>
        )}
        <p className="text-sm text-fg-secondary">{t("send")}</p>
        <p className="text-sm text-fg-tertiary">{t("neutral")}</p>
      </section>
    </div>
  );
}
