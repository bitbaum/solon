/**
 * A model text: a law written to be adapted, held as an act of an authority
 * that publishes model texts (design: docs/design/2026-12-reform-programme.md,
 * "Templates are acts").
 *
 * A template is three things, as the bodies that publish model laws write
 * them: the text; choices marked in the text; and a commentary beside each
 * provision that keeps the reasons for a rule apart from advice on enacting it.
 *
 * Marks, in the text of a provision:
 *   [[label: first option | second option]]   one of these is chosen
 *   [[label]]                                 the person fills it in
 * The label says what is being decided, in the language of the text. Nothing
 * else about a choice is stored anywhere: a draft made from the template still
 * carries the mark until its author replaces the provision's words, and the
 * marks left are counted on every read (src/lib/law/models/choices.ts).
 *
 * The commentary is content beside the template. It is shown beside the
 * provision and never enters a draft.
 */
import type { TaskText } from "@/lib/config/services/types";
import type { ActKind } from "../index";

export interface ModelCommentary {
  /** Why a place might want the rule, and what the choice in it decides. */
  policy: string;
  /** What to check when writing it into a place's law. */
  enactment: string;
}

export interface ModelProvision {
  /** The provision's anchor, unique within the text. */
  path: string;
  heading: string;
  text: string;
  /** In the language of the text. */
  commentary?: ModelCommentary;
}

export interface ModelText {
  /** Names the act in the register (`publisher_ref`): `<authority key>:<this>`. */
  ref: string;
  /** Key in LAW_AUTHORITIES of an authority with `models: true`. */
  authority: string;
  kind: ActKind;
  /** BCP 47: the language the text and its commentary are written in. */
  lang: string;
  title: string;
  /** What it is for, in one sentence. */
  summary: TaskText;
  /** Who wrote the text. Shown on every page of it. */
  author: TaskText;
  /** Who paid for it. Shown on every page of it. */
  funding: TaskText;
  /** Who has read it since, or that nobody has. */
  review: TaskText;
  /** The day this wording was written (ISO): a changed wording is a new version from that day. */
  written: string;
  /** A licence of the policy (src/lib/config/places/licences.ts). */
  licenceSpdx: string;
  /** None for the empty act: a law written from nothing starts there. */
  provisions: readonly ModelProvision[];
}
