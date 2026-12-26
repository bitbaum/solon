import { redirect } from "@/i18n/navigation";
import { toLocale } from "@/i18n/routing";

/** The file is one for every place; it had its address under Zürich until 2026-12-26. */
export default async function OldFilePage({ params }: { params: Promise<{ locale: string }> }) {
  redirect({ href: "/government/mine", locale: toLocale((await params).locale) });
}
