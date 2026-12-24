"use client";

import { startTransition, useActionState, useId, useMemo } from "react";
import { useTranslations } from "next-intl";
import { removeProfile, saveProfile, type ProfileState } from "@/lib/people/actions";
import { TextBox } from "@/components/chat/text-box";
import PlacePicker from "@/components/places/place-picker";
import Disclosure from "@/components/ui/disclosure";
import { BIO_MAX, HANDLE_MAX, NAME_MAX } from "@/lib/people/rules";
import type { OwnProfile } from "@/lib/people/store";
import { readPlaces, toggleMyPlace, useMyPlacesText } from "@/lib/places/my-places";

/** What became of the last press: a refusal in words, or that it is saved. */
export function Outcome({ state }: { state: ProfileState }) {
  const t = useTranslations("Profiles");
  if (state.problem)
    return (
      <p role="alert" className="text-sm font-medium text-fg-primary">
        {t(`problems.${state.problem}`)}
      </p>
    );
  return (
    <p role="status" className="text-sm text-fg-secondary">
      {state.saved ? t("saved") : ""}
    </p>
  );
}

/**
 * Makes a profile or changes one. The places offered are the ones it shows and
 * those marked in this browser (my-places.ts); only a ticked one is sent, so
 * where someone lives leaves their browser by their own tick and never before.
 */
export default function ProfileForm({ profile }: { profile?: OwnProfile }) {
  const t = useTranslations("Profiles");
  const mine = useTranslations("MyPlaces");
  const [state, act, busy] = useActionState(saveProfile, {});
  const id = useId();
  const stored = useMyPlacesText();
  const places = useMemo(() => {
    const shown = profile?.places ?? [];
    const has = new Set(shown.map((p) => p.path));
    return [
      ...shown.map((p) => ({ ...p, ticked: true })),
      ...readPlaces(stored)
        .filter((p) => !has.has(p.path))
        .map((p) => ({ ...p, ticked: false })),
    ];
  }, [profile, stored]);

  return (
    <form
      action={act}
      // Sent by hand, because a form sent by its action is emptied afterwards: a refused
      // address would cost the person everything they wrote.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => act(form));
      }}
      className="space-y-5"
    >
      {profile && <input type="hidden" name="id" value={profile.id} />}
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-medium text-fg-primary">
          {t("name")}
        </label>
        {/* A plain field: a name is typed, not dictated. */}
        <input
          id={`${id}-name`}
          name="name"
          className="field mt-2 bg-surface-base"
          defaultValue={profile?.name ?? ""}
          required
          maxLength={NAME_MAX}
          autoComplete="off"
          placeholder={t("nameExample")}
        />
      </div>
      {!profile && (
        <div>
          <label htmlFor={`${id}-handle`} className="text-sm font-medium text-fg-primary">
            {t("handle")}
          </label>
          <input
            id={`${id}-handle`}
            name="handle"
            className="field mt-2 bg-surface-base"
            maxLength={HANDLE_MAX}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={`${id}-handle-hint`}
          />
          <p id={`${id}-handle-hint`} className="mt-2 text-sm text-fg-tertiary">
            {t("handleHint")}
          </p>
        </div>
      )}
      <TextBox
        id={`${id}-bio`}
        name="bio"
        label={t("bio")}
        defaultValue={profile?.bio ?? ""}
        maxLength={BIO_MAX}
      />
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-fg-primary">{t("places")}</legend>
        {places.map((p) => (
          <label key={p.path} className="flex min-h-11 items-center gap-3 text-fg-primary">
            <input
              type="checkbox"
              name="place"
              value={`${p.kind}:${p.path}`}
              defaultChecked={p.ticked}
              className="size-5 shrink-0"
            />
            <span className="min-w-0">
              {p.name}
              <span className="block text-sm text-fg-tertiary">{mine(`mark.${p.kind}`)}</span>
            </span>
          </label>
        ))}
        <p className="text-sm text-fg-tertiary">
          {places.length > 0 ? t("placesHint") : t("placesNone")}
        </p>
        <Disclosure title={t("findPlace")} open={places.length === 0}>
          <PlacePicker onPick={(place) => toggleMyPlace({ ...place, kind: "live" })} />
        </Disclosure>
      </fieldset>
      <Outcome state={state} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {profile ? t("save") : t("make")}
      </button>
    </form>
  );
}

/** Deletes a profile; the page around it has said what that does. */
export function DeleteProfile({ id }: { id: string }) {
  const t = useTranslations("Profiles");
  const [state, act, busy] = useActionState(removeProfile, {});
  return (
    <form action={act} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <Outcome state={state} />
      <button type="submit" disabled={busy} className="btn-secondary min-h-11">
        {t("deleteNow")}
      </button>
    </form>
  );
}
