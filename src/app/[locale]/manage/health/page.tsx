import { sql } from "drizzle-orm";
import type { HealthCheck } from "@bitbaum/adminkit";
import { Health } from "@bitbaum/adminkit/react";
import { isMailConfigured } from "@bitbaum/mail-kit";
import { Link } from "@/i18n/navigation";
import { OfficeFrame, BASE, gate } from "@/components/manage/office";
import { db } from "@/lib/db/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Health — Manage Solon", robots: { index: false } };

/** Is it working: the site (this page rendered), the data (the database answers), mail. */
export default async function ManageHealth() {
  const editor = await gate("health");
  const data = await db
    .execute(sql`select 1`)
    .then(() => true)
    .catch(() => false);
  const checks: HealthCheck[] = [
    { id: "site", ok: true },
    { id: "data", ok: data },
    {
      id: "mail",
      ok: isMailConfigured(),
      ...(isMailConfigured()
        ? {}
        : { status: "No mail server is set on the box, so sign-in codes cannot be sent." }),
    },
  ];
  return (
    <OfficeFrame current="health" editor={editor}>
      <Health
        product="Solon"
        base={BASE}
        checks={checks}
        support={{
          ...(process.env.SOLON_RELEASE ? { version: process.env.SOLON_RELEASE } : {}),
          errors: [],
          links: [{ label: "The public health check", href: "/api/health" }],
        }}
        Link={Link}
      />
    </OfficeFrame>
  );
}
