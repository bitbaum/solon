// experience-exempt: names and addresses that go into a legal paper are typed, and stay on the device
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { brand } from "@/lib/brand/brand";
import type { CertificateKind } from "@/lib/config/services/move";
import {
  certificate,
  certificateGaps,
  nameFits,
  NO_CERTIFICATE,
  type CertificateInput,
} from "@/lib/government/certificate";
import { download } from "./download";

const FIELDS: Readonly<Record<CertificateKind, readonly (keyof CertificateInput)[]>> = {
  corporation: ["name", "agent", "agentAddress", "shares", "par", "signer", "signerAddress"],
  llc: ["name", "agent", "agentAddress", "signer"],
};

/** The certificate, written on the reader's device from what they type. Nothing is sent. */
export default function CertificateMaker({ kind }: { kind: CertificateKind }) {
  const t = useTranslations("Government.move.paper");
  const [input, setInput] = useState(NO_CERTIFICATE);
  const [problem, setProblem] = useState<"missing" | "letters" | "failed" | null>(null);

  const label = (field: keyof CertificateInput) =>
    t(field === "signer" ? (kind === "llc" ? "person" : "incorporator") : field);

  async function make() {
    setProblem(null);
    if (certificateGaps(kind, input).length) return setProblem("missing");
    try {
      const { paperPdf, winAnsi } = await import("@/lib/law/amend/letter-pdf");
      // A "?" the reader did not type is a letter the PDF cannot write.
      const lost = Object.values(input).some(
        (v) => winAnsi(v).split("?").length > v.split("?").length,
      );
      if (lost) return setProblem("letters");
      const file = `certificate-${kind === "llc" ? "formation" : "incorporation"}.pdf`;
      download(await paperPdf(certificate(kind, input)), file, "application/pdf");
    } catch {
      setProblem("failed");
    }
  }

  return (
    <form
      className="space-y-4"
      data-certificate={kind}
      onSubmit={(e) => {
        e.preventDefault();
        void make();
      }}
    >
      <p className="text-fg-primary">{t("promise", { brand: brand.name })}</p>
      {FIELDS[kind].map((field) => (
        <label key={field} className="flex flex-col gap-1 text-base text-fg-primary">
          {label(field)}
          <input
            value={input[field]}
            onChange={(e) => setInput({ ...input, [field]: e.target.value })}
            inputMode={field === "shares" || field === "par" ? "decimal" : undefined}
            maxLength={200}
            autoComplete="off"
            className="field"
          />
          {field === "par" && <span className="text-sm text-fg-secondary">{t("parHint")}</span>}
          {field === "name" && input.name.trim() && !nameFits(kind, input.name) && (
            <span role="status" className="text-sm font-semibold text-fg-primary">
              {t(kind === "llc" ? "wordLlc" : "wordCorporation")}
            </span>
          )}
        </label>
      ))}
      <button type="submit" className="btn-primary min-h-12 w-full text-base sm:w-auto">
        {t("make")}
      </button>
      {problem && (
        <p role="alert" className="font-semibold text-fg-primary">
          {t(problem)}
        </p>
      )}
    </form>
  );
}
