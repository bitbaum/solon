import { describe, expect, it } from "vitest";
import { EVENTS, readOnOf, REMEDIES, TOPICS } from "@/lib/config/services/zurich/processes";
import {
  PROFILED_OFFICES,
  profileOf,
  SERVICE_OFFICES,
} from "@/lib/config/services/zurich/profiles";
import type { TaskText } from "@/lib/config/services/types";
import {
  eventsWith,
  GOVERNMENTS,
  languageOf,
  levelOf,
  processesByTopic,
  processIn,
  dealingsOf,
  ZURICH,
  type Government,
} from "../governments";
import {
  officeBySlug,
  officeOf,
  processesOf,
  servicesFor,
  ZURICH_OFFICES,
  ZURICH_SERVICES,
} from "../offices";

/** Every dealing of every government. */
const PROCESSES = GOVERNMENTS.flatMap((g) => g.processes);
/** English, and the language of the government that says it. */
const said = (text: TaskText, g: Government) =>
  Boolean(text.en.trim() && text[languageOf(g)]?.trim());
const both = (text: TaskText) => Boolean(text.en.trim() && text.de?.trim());

describe("the processes written out", () => {
  it("has one address each, away from every office's", () => {
    const ids = PROCESSES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(110);
    // /do, /life, /help and /mine are pages beside /[slug].
    expect(["do", "life", "help", "mine"].filter((slug) => officeBySlug(slug))).toEqual([]);
  });

  it.each(PROCESSES.map((p) => [p.id, p] as const))(
    "%s is whole, in its place's language",
    (_, p) => {
      const texts = [p.title, p.body, p.who, p.fee, p.time, p.next, ...(p.bring ?? []), ...p.steps];
      for (const text of texts) if (text) expect(said(text, levelOf(p.id))).toBe(true);
      expect(p.steps.length).toBeGreaterThan(0);
      expect(TOPICS).toContain(p.topic);
      expect(p.offices.filter((slug) => !officeBySlug(slug))).toEqual([]);
      expect(p.links.length).toBeGreaterThan(0);
      for (const url of [p.source, ...p.links.map((l) => l.url)])
        expect(url).toMatch(/^https:\/\//);
      expect(servicesFor(p).length).toBe(p.services?.length ?? 0);
      expect(readOnOf(p)).toMatch(/^2026-12-/);
    },
  );

  it("says in both languages what to do when the answer is no", () => {
    for (const r of Object.values(REMEDIES)) {
      expect(both(r.text)).toBe(true);
      expect(Boolean(r.rule) || Boolean(r.law?.length)).toBe(true);
    }
  });

  it("puts every process under one topic", () => {
    for (const g of GOVERNMENTS) {
      const shown = processesByTopic("en", g).flatMap((topic) => topic.tasks);
      expect(shown.length, g.id).toBe(dealingsOf(g).length);
    }
  });
});

describe("life events", () => {
  const EVERY = GOVERNMENTS.flatMap((g) => (g.events ?? []).map((e) => [g, e] as const));

  it("lead only to dealings that hold in the place, and say something at each step", () => {
    expect(EVENTS.length).toBe(12);
    for (const [g, event] of EVERY) {
      expect(said(event.title, g) && said(event.lead, g)).toBe(true);
      for (const s of event.steps) {
        for (const text of [s.when, s.note, s.title, ...(s.bring ?? [])])
          if (text) expect(said(text, g), `${g.id} ${text.en}`).toBe(true);
        if (s.process) expect(processIn(g, s.process), `${g.id} ${s.process}`).not.toBeNull();
        else expect(Boolean(s.note), `${g.id} ${s.when.en}`).toBe(true);
      }
    }
    expect(eventsWith(ZURICH, "kindergarten").map((e) => e.id)).toContain("having-a-baby");
  });

  it("ask only what a step depends on, and depend only on what is asked", () => {
    for (const [g, event] of EVERY) {
      const named = event.steps.map((s) => s.id ?? s.process);
      if (event.plan) expect(new Set(named).size, `${g.id}/${event.id}`).toBe(named.length);
      const plan = event.plan;
      const choice = plan?.choice ? [plan.choice] : [];
      const options = [...(plan?.questions ?? []), ...choice].flatMap((q) =>
        q.options.map((o) => `${q.id}=${o.id}`),
      );
      const used = [
        ...event.steps,
        ...(plan?.questions ?? []),
        ...choice.flatMap((c) => c.rules),
        ...(event.facts ?? []).flatMap((f) => f.of),
      ].flatMap((s) =>
        Object.entries(s.if ?? {}).flatMap(([q, wanted]) => wanted.map((o) => `${q}=${o}`)),
      );
      expect(used.filter((u) => !options.includes(u))).toEqual([]);
      for (const c of choice)
        expect(c.rules.filter((r) => !c.options.some((o) => o.id === r.option))).toEqual([]);
      for (const q of event.plan?.questions ?? [])
        expect(
          used.some((u) => u.startsWith(`${q.id}=`)),
          q.id,
        ).toBe(true);
    }
  });
});

describe("what an office is for", () => {
  it("is told only of offices that exist, in both languages", () => {
    expect(PROFILED_OFFICES.length).toBeGreaterThanOrEqual(100);
    expect(PROFILED_OFFICES.filter((slug) => !officeBySlug(slug))).toEqual([]);
    for (const slug of PROFILED_OFFICES) {
      const profile = profileOf(slug)!;
      expect(both(profile.does) && (!profile.hours || both(profile.hours)), slug).toBe(true);
    }
  });

  it("is told of every office the city runs and every one a process names", () => {
    const silent = ZURICH_OFFICES.filter(
      (o) => (o.level === "city" || processesOf(o).length > 0) && !profileOf(o.slug),
    ).map((o) => o.slug);
    expect(silent).toEqual(["projektstab-stadtrat"]);
  });

  it("gives most online services an office", () => {
    const ids = new Set(ZURICH_SERVICES.map((s) => s.id));
    for (const [id, slug] of Object.entries(SERVICE_OFFICES)) {
      expect(ids.has(id), id).toBe(true);
      expect(officeBySlug(slug), slug).not.toBeNull();
    }
    expect(ZURICH_SERVICES.filter((s) => !officeOf(s)).length).toBeLessThan(39);
  });
});
