"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { editorFor } from "@/lib/blog/editors";
import { checkAssistantRequest } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { handleFrom } from "@/lib/people/rules";
import {
  ProfileError,
  createProfile,
  deleteProfile,
  hideName,
  setHidden,
  showName,
  updateProfile,
  type ProfileProblem,
} from "@/lib/people/store";

export interface ProfileState {
  problem?: ProfileProblem | "signIn" | "slow" | "failed";
  saved?: true;
}

type Session = NonNullable<Awaited<ReturnType<typeof auth>>>;

/** One change by the signed-in person: who they are, a limit, and a refusal in words the page has. */
async function change(act: (session: Session) => Promise<void>): Promise<ProfileState> {
  const session = await auth().catch(() => null);
  if (!session) return { problem: "signIn" };
  if (!(await checkAssistantRequest(session.actorId, "profiles")).allowed)
    return { problem: "slow" };
  try {
    await act(session);
    return { saved: true };
  } catch (error) {
    if (error instanceof ProfileError) return { problem: error.problem };
    // The cause only: a line that held the names or the account would pair them in the server's log.
    console.error("profile change failed", (error as { code?: string })?.code ?? "unknown");
    return { problem: "failed" };
  }
}

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

/** The ticked places, each sent as `live:<path>` or `follow:<path>`. */
const placesIn = (form: FormData) =>
  form.getAll("place").flatMap((value) => {
    const [, kind, path] = /^(live|follow):(.{1,300})$/.exec(String(value)) ?? [];
    return path ? [{ kind: kind as "live" | "follow", path }] : [];
  });

/** Makes a profile, or changes one when the form names it. */
export async function saveProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  return change(async ({ accountId }) => {
    const said = { name: text(form, "name"), bio: text(form, "bio") };
    const id =
      text(form, "id") ||
      (
        await createProfile(db, accountId, {
          ...said,
          handle: text(form, "handle").trim() || handleFrom(said.name),
        })
      ).id;
    await updateProfile(db, placesConfig, accountId, id, { ...said, places: placesIn(form) });
    revalidatePath("/[locale]/profiles", "page");
  });
}

export async function removeProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  return change(async ({ accountId }) => {
    await deleteProfile(db, accountId, text(form, "id"));
    revalidatePath("/[locale]/profiles", "page");
  });
}

/** Puts one of the person's names on a proposal, or takes it off (`off`). */
export async function setVoice(_: ProfileState, form: FormData): Promise<ProfileState> {
  return change(async ({ accountId, actorId }) => {
    const amendmentId = text(form, "proposal");
    if (form.has("off")) await hideName(db, actorId, amendmentId);
    else
      await showName(
        db,
        { accountId, actor: { via: "account", actorId } },
        { amendmentId, profileId: text(form, "profile") },
      );
    revalidatePath("/[locale]/law/amendments/[id]", "page");
  });
}

/** For the people who run the site: takes a profile off it, or puts it back. */
export async function moderate(form: FormData): Promise<void> {
  if (!(await editorFor())) return;
  await setHidden(db, text(form, "handle"), text(form, "hidden") === "1");
  revalidatePath("/[locale]/people/[handle]", "page");
}
