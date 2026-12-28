"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { editorFor } from "@/lib/blog/editors";
import { checkAssistantRequest, clientIp } from "@/lib/chat/rate-limit";
import { db } from "@/lib/db/client";
import { codeIn, workDomain } from "./rules";
import {
  accept,
  addKind,
  certificateBy,
  CertificateError,
  closeKind,
  give,
  setCertifierHidden,
  stop,
  type Acting,
  type CertificateProblem,
  type KindInput,
} from "./store";

export type Problem = CertificateProblem | "signIn" | "slow" | "failed" | "unknown";
export type Done<T = true> = { ok: T } | { problem: Problem };

const today = () => new Date().toISOString().slice(0, 10);

/** One change by the signed-in person: who they are, a limit, and a refusal in words the page has. */
async function change<T>(act: (who: Acting) => Promise<T>): Promise<Done<T>> {
  const session = await auth().catch(() => null);
  if (!session) return { problem: "signIn" };
  if (!(await checkAssistantRequest(session.actorId, "certificates")).allowed)
    return { problem: "slow" };
  try {
    const { email, emailConfirmed } = session.user;
    const ok = await act({
      accountId: session.accountId,
      domain: workDomain(email, emailConfirmed),
    });
    revalidatePath("/[locale]/certificates", "layout");
    return { ok };
  } catch (error) {
    if (error instanceof CertificateError) return { problem: error.problem };
    // The cause only: the names people wrote do not belong in the server's log.
    console.error("certificate change failed", (error as { code?: string })?.code ?? "unknown");
    return { problem: "failed" };
  }
}

export const saveKind = async (input: KindInput) => change((who) => addKind(db, who, input));
export const endKind = async (kindId: string) =>
  change(async (who) => {
    await closeKind(db, who, String(kindId));
    return true as const;
  });
export const giveCertificate = async (input: { kindId: string; holder: string; paidBy: string }) =>
  change((who) => give(db, who, input, today()));
export const stopCertificate = async (input: { code: string; forget: boolean }) =>
  change(async (who) => {
    await stop(db, who, input, today());
    return true as const;
  });
export const sayAccepted = async (input: { kindId: string; accepts: boolean }) =>
  change(async (who) => {
    await accept(db, who, input);
    return true as const;
  });

/** Whether a typed code is one: its code as the address has it. Open to everybody, but not for guessing. */
export async function findCertificate(typed: string): Promise<Done<string>> {
  const code = codeIn(String(typed).slice(0, 300));
  if (!code) return { problem: "unknown" };
  if (!(await checkAssistantRequest(clientIp(await headers()), "certificateCheck")).allowed)
    return { problem: "slow" };
  try {
    return (await certificateBy(db, code)) ? { ok: code } : { problem: "unknown" };
  } catch {
    return { problem: "failed" };
  }
}

/** For the people who run the site: takes a certifier off it, or puts it back. */
export async function moderateCertifier(form: FormData): Promise<void> {
  if (!(await editorFor())) return;
  await setCertifierHidden(db, String(form.get("kind")), form.get("hidden") === "1");
  revalidatePath("/[locale]/certificates", "layout");
}
