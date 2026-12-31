"use client";

/**
 * What the pages of a draft do for the programme it belongs to: put a draft
 * just filed into it, or move it to the draft's newest revision. Both are the
 * programme's next revision, filed by its author.
 */
export async function addToProgramme(
  programme: string,
  amendment: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  try {
    const res = await fetch(`/api/v1/law/programmes/${programme}/items`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ amendment }),
    });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, reason: body.error ?? String(res.status) };
  } catch {
    return { ok: false, reason: "network" };
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A programme id from an address, or nothing: an address is never trusted to be one. */
export const programmeParam = (value: string | string[] | undefined): string | undefined =>
  typeof value === "string" && UUID.test(value) ? value : undefined;
