"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { sayAccepted, type Problem } from "@/lib/certificates/actions";

/** "We accept it", said for the firm of the person's confirmed work address. */
export default function AcceptButton({ kindId, accepted }: { kindId: string; accepted: boolean }) {
  const t = useTranslations("Certificates");
  const router = useRouter();
  const [problem, setProblem] = useState<Problem | null>(null);
  return (
    <div className="space-y-3">
      <button
        type="button"
        className="btn-secondary min-h-12 text-base"
        onClick={() =>
          void sayAccepted({ kindId, accepts: !accepted }).then(
            (r) => {
              setProblem("problem" in r ? r.problem : null);
              router.refresh();
            },
            () => setProblem("failed"),
          )
        }
      >
        {t(accepted ? "acceptNot" : "accept")}
      </button>
      {problem && (
        <p role="alert" className="text-base font-semibold text-fg-primary">
          {t(`problems.${problem}`)}
        </p>
      )}
    </div>
  );
}
