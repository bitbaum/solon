"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { addToProgramme } from "./programme-client";

/** Puts a draft into a programme that does not hold it yet: one tap, for the programme's author. */
export default function ProgrammePut({
  programme,
  amendment,
}: {
  programme: string;
  amendment: string;
}) {
  const t = useTranslations("Reform.back");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={busy}
        className="btn-secondary min-h-12 w-full sm:w-auto"
        onClick={async () => {
          setBusy(true);
          setError(null);
          const done = await addToProgramme(programme, amendment);
          setBusy(false);
          if (done.ok) router.refresh();
          else setError(t("putFailed", { reason: done.reason }));
        }}
      >
        {busy ? t("putting") : t("put")}
      </button>
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </div>
  );
}
