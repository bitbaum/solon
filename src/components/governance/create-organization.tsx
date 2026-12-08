"use client";

import { TextBox } from "@/components/chat/text-box";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { organizationMessage } from "@/lib/bitcoin/message";
import {
  DEFAULT_PROFILE,
  GOVERNANCE_PROFILE_LIST,
  GOVERNANCE_PROFILES,
  defaultProfileForKind,
} from "@/lib/config/governance-profiles";
import type { GovernanceProfileId } from "@/lib/db/enums";
import type { LokiGrant } from "@/lib/loki-grant";
import { COLLECTIVE_KINDS, type CollectiveKindId } from "@/lib/collective-kinds";
import { DEFAULT_COLLECTIVE_KIND } from "@/lib/db/enums";
import { bodyProblem, nameProblem, slugProblem } from "@/lib/domain/organization-rules";
import ActStep from "./act-step";
import KindPicker from "./kind-picker";
import type { PlaceForGroup } from "@/lib/places/groups";
import StructurePicker from "./structure-picker";

interface Verdict {
  created: boolean;
  verified: boolean;
  reason?: string;
  slug?: string;
}

/**
 * Founding is the same shape as claiming a seat: fill in the fields and press
 * the button. Signing with a Bitcoin key is optional; when chosen, the same
 * fields work in Sparrow, Electrum and Bitcoin Core.
 *
 * The signed text binds the address, the name, the identity and (when Loki
 * vouched) the project, so editing any of them after signing changes the text
 * and the old signature stops verifying. That is the point, not a bug.
 */
export default function CreateOrganization({
  actorId,
  defaultFounderName,
  prefill,
  grant,
  forPlace = null,
  forProposal = null,
  defaultKind = null,
}: {
  actorId: string;
  defaultFounderName: string;
  prefill: { slug: string; name: string; description: string };
  grant: LokiGrant | null;
  /** Founded from a place's page: the group is for that place and is listed there. */
  forPlace?: PlaceForGroup | null;
  /** Founded from a proposed place's page: the group works for that proposal and is listed on it. */
  forProposal?: { slug: string; name: string } | null;
  /** The kind the link from the place's page proposes (a civic body, a local fund). */
  defaultKind?: CollectiveKindId | null;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(prefill.slug);
  const [name, setName] = useState(prefill.name);
  const [description, setDescription] = useState(prefill.description);
  const [founderName, setFounderName] = useState(defaultFounderName);
  const [profile, setProfile] = useState<GovernanceProfileId>(DEFAULT_PROFILE);
  const [kind, setKind] = useState<CollectiveKindId>(defaultKind ?? DEFAULT_COLLECTIVE_KIND);
  const [place, setPlace] = useState(
    forPlace
      ? {
          country_code: forPlace.country_code,
          region: forPlace.region,
          locality: forPlace.locality,
        }
      : { country_code: "", region: "", locality: "" },
  );
  const [orangecatGroup, setOrangecatGroup] = useState("");
  const [address, setAddress] = useState("");
  const [signature, setSignature] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const slugIssue = slug ? slugProblem(slug) : null;
  const nameIssue = name ? nameProblem(name) : null;
  const bodyIssue = bodyProblem({ kind, place });
  const ready =
    !!slug && !slugIssue && !!name && !nameIssue && !bodyIssue && founderName.trim().length >= 2;

  // Picking a kind suggests how it decides; the founder may still override
  // below, and the override is what gets signed.
  function chooseKind(next: CollectiveKindId) {
    setKind(next);
    setProfile(defaultProfileForKind(next));
  }
  const placeField = (key: keyof typeof place, label: string, placeholder: string) => (
    <TextBox
      id={`org-${key}`}
      label={label}
      multiline={false}
      value={place[key]}
      onValueChange={(next) => setPlace({ ...place, [key]: next })}
      placeholder={placeholder}
    />
  );

  const message =
    ready && address
      ? organizationMessage({
          slug,
          name: name.trim(),
          actorId,
          founderAddress: address,
          project: grant?.project ?? null,
          decides: profile,
        })
      : null;

  async function submit(withKey: boolean) {
    setSubmitting(true);
    setVerdict(null);
    try {
      const res = await fetch("/api/orgs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          description: description.trim() || null,
          founderName,
          governanceProfile: profile,
          kind,
          place: place.locality || place.region || place.country_code ? place : null,
          orangecatGroup: orangecatGroup.trim() || null,
          placePath: forPlace?.path ?? null,
          proposal: forProposal?.slug ?? null,
          ...(withKey ? { address, signature } : {}),
          grant,
        }),
      });
      const body = (await res.json()) as Verdict;
      setVerdict(body);
      if (body.created && body.slug) router.push(`/orgs/${body.slug}`);
    } catch {
      setVerdict({
        created: false,
        verified: false,
        reason: "The connection dropped, so nothing was saved. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const field =
    "mt-1 w-full rounded-control border border-default bg-surface-raised px-3 py-2 text-sm text-fg-primary";

  return (
    <div className="space-y-5 rounded-surface border border-default bg-surface-base p-6">
      <div>
        <label className="block text-sm font-medium text-fg-primary" htmlFor="org-slug">
          Address
        </label>
        <input
          id="org-slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
          placeholder="e.g. wednesday-supper"
          className={`${field} font-mono`}
        />
        <p className="mt-1.5 text-xs text-fg-tertiary">
          {slugIssue ?? `The organization's public page will be /orgs/${slug || "…"}.`}
        </p>
      </div>

      <TextBox
        id="org-name"
        label="Name"
        multiline={false}
        value={name}
        onValueChange={setName}
        hint={nameIssue || undefined}
      />

      <div>
        <TextBox
          id="org-description"
          label={
            <>
              What it governs <span className="text-fg-tertiary">(optional)</span>
            </>
          }
          value={description}
          onValueChange={setDescription}
          rows={3}
          maxLength={500}
        />
      </div>

      <KindPicker value={kind} onChange={chooseKind} />

      {forPlace && (
        <p
          className="rounded-surface border border-default bg-surface-raised p-4 text-sm leading-relaxed text-fg-secondary"
          data-for-place={forPlace.path}
        >
          For <span className="font-semibold text-fg-primary">{forPlace.name}</span>
          {forPlace.where ? ` (${forPlace.where})` : ""}. It will be listed on {forPlace.name}
          &rsquo;s page, so the people who live there find it. It speaks for its members, not for
          the authority that governs {forPlace.name}.
        </p>
      )}

      {forProposal && (
        <p
          className="rounded-surface border border-default bg-surface-raised p-4 text-sm leading-relaxed text-fg-secondary"
          data-for-proposal={forProposal.slug}
        >
          For the proposal <span className="font-semibold text-fg-primary">{forProposal.name}</span>
          . It will be listed on the proposal&rsquo;s page beside any other group working for it. It
          is one group for the proposal, not the proposal itself, and speaks for its members only.
        </p>
      )}

      {/* Where it belongs. Required for a place-bound kind, offered to all:
          an association in Witikon is still in Witikon. */}
      <fieldset>
        <legend className="block text-sm font-medium text-fg-primary">
          Where it belongs{" "}
          {!COLLECTIVE_KINDS[kind].needsPlace && (
            <span className="text-fg-tertiary">(optional)</span>
          )}
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {placeField("country_code", "Country", "CH")}
          {placeField("region", "Region", "Zürich")}
          {placeField("locality", "Locality", "Witikon")}
        </div>
        {bodyIssue && <p className="mt-1.5 text-xs text-fg-tertiary">{bodyIssue}</p>}
      </fieldset>

      <div>
        <label className="block text-sm font-medium text-fg-primary" htmlFor="org-oc-group">
          Your OrangeCat organisation <span className="text-fg-tertiary">(optional)</span>
        </label>
        <input
          id="org-oc-group"
          value={orangecatGroup}
          onChange={(e) => setOrangecatGroup(e.target.value.toLowerCase())}
          placeholder="its address on orangecat.ch, e.g. witikon-fund"
          className={`${field} font-mono`}
        />
        <p className="mt-1.5 text-xs text-fg-tertiary">
          Binds the two into one body: its wallet there, its decisions here. OrangeCat must confirm
          the organisation is yours; its kind and place fill in what you leave blank.
        </p>
      </div>

      {/* Chosen before signing: the choice is part of the signed text
          (`decides:`), so a founder who signs with a key signs the structure too. */}
      <StructurePicker value={profile} onChange={setProfile} />

      <div>
        <label className="block text-sm font-medium text-fg-primary" htmlFor="org-profile">
          How it decides
        </label>
        <select
          id="org-profile"
          value={profile}
          onChange={(e) => setProfile(e.target.value as GovernanceProfileId)}
          className={field}
        >
          {GOVERNANCE_PROFILE_LIST.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        {/* The one line a non-lawyer can act on, from the same registry the
            votes will be counted by. Changing it later is a governance-rules
            vote (humans-only by default), so it is said here, before signing. */}
        <p className="mt-1.5 text-xs text-fg-tertiary">
          {GOVERNANCE_PROFILES[profile].suitedTo} Changing this later takes a governance-rules vote.
        </p>
      </div>

      <TextBox
        id="org-founder"
        label="Your name on the roster"
        multiline={false}
        value={founderName}
        onValueChange={setFounderName}
      />

      <ActStep
        label="Found the organization"
        onAct={() => submit(false)}
        disabled={!ready}
        submitting={submitting}
        rejection={verdict && !verdict.created ? (verdict.reason ?? "Founding failed.") : null}
        signing={{
          fields: (
            <div>
              <label className="block text-sm font-medium text-fg-primary" htmlFor="org-address">
                Your Bitcoin address
              </label>
              <input
                id="org-address"
                value={address}
                onChange={(e) => setAddress(e.target.value.trim())}
                placeholder="bc1… or 1…"
                className={`${field} font-mono`}
              />
              <p className="mt-1.5 text-xs text-fg-tertiary">
                Your signed votes in this organization must recover to this address, so use a key
                you control and can sign with again.
              </p>
            </div>
          ),
          message,
          hint: "that address",
          signature,
          onSignatureChange: setSignature,
          onSubmitSigned: () => submit(true),
        }}
      />
    </div>
  );
}
