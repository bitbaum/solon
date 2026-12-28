"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TextBox } from "@/components/chat/text-box";
import { useRouter } from "@/i18n/navigation";
import { findCertificate, type Problem } from "@/lib/certificates/actions";
import { CERTIFICATES_PATH } from "@/lib/certificates/wish";
import ListenButton from "./listen-button";
import { BIG } from "./look";

/** Eight letters and digits in, one clear answer out. */
export default function CheckCode() {
  const t = useTranslations("Certificates");
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  async function check() {
    if (!typed.trim() || busy) return;
    setBusy(true);
    setProblem(null);
    const found = await findCertificate(typed).catch(() => ({ problem: "failed" as const }));
    if ("ok" in found) return router.push(`${CERTIFICATES_PATH}/${found.ok}`);
    setBusy(false);
    setProblem(found.problem);
  }
  return (
    <section className="space-y-6" data-check>
      <p className="text-lg text-fg-secondary">{t("checkHint")}</p>
      <ListenButton text={t("checkHint")} />
      <TextBox
        ariaLabel={t("code")}
        multiline={false}
        value={typed}
        onValueChange={setTyped}
        onSubmit={() => void check()}
        placeholder="ABCD-EFGH"
        inputProps={{ autoComplete: "off", autoCapitalize: "characters", spellCheck: false }}
      />
      {problem && (
        <p role="alert" className="text-lg font-semibold text-fg-primary">
          {t(`problems.${problem}`)}
        </p>
      )}
      <button
        type="button"
        className={`btn-primary ${BIG}`}
        disabled={busy}
        onClick={() => void check()}
      >
        {t(busy ? "busy" : "do.check")}
      </button>
    </section>
  );
}
