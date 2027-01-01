import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createTranslator } from "next-intl";
import en from "../../../../messages/en.json";
import { PLACE_BODIES, bodiesOfPlace, type PlaceBody } from "@/lib/config/bodies";
import PlaceBodies from "../place-bodies";

const t = createTranslator({ locale: "en", messages: en, namespace: "Bodies" });
const render = (bodies: readonly PlaceBody[], sayWhenNone = false) =>
  renderToStaticMarkup(
    createElement(PlaceBodies, { place: "Testland", bodies, locale: "en", t, sayWhenNone }),
  );

// Made up, so the row's anatomy is tested apart from what any place has recorded.
const full: PlaceBody = {
  key: "tl.assembly",
  place: { scheme: "made_up", value: "1" },
  kind: "legislature",
  name: { xx: "Testlands Ting", en: "Assembly of Testland" },
  language: "xx",
  website: { url: "https://www.ting.example/", readOn: "2026-01-02" },
  members: { url: "https://www.ting.example/members", readOn: "2026-01-02" },
  publishes: { url: "https://www.ting.example/decisions", readOn: "2026-01-02" },
};
const bare: PlaceBody = {
  key: "tl.count",
  place: full.place,
  kind: "statistics_office",
  name: { en: "Testland Counts" },
  language: "en",
  website: { url: "https://count.example", readOn: "2026-03-04" },
};

describe("who decides here", () => {
  it("shows nothing on a place's page where no body is recorded", () => {
    expect(render([])).toBe("");
  });

  it("says so on the law page, with the way to add one on the same screen", () => {
    const html = render([], true);
    expect(html).toContain("data-place-bodies-none");
    expect(html).toContain("No bodies are recorded for Testland yet");
    expect(html).toContain('href="mailto:');
    expect(html).not.toContain("data-body=");
  });

  it("gives every row one anatomy: kind, own name, English beneath, website, members, publications", () => {
    const html = render([full]);
    const row = html.slice(html.indexOf('data-body="tl.assembly"'));
    const at = (text: string) => row.indexOf(text);
    const order = [
      at("Legislature"),
      at('lang="xx"'),
      at("Testlands Ting"),
      at("Assembly of Testland"),
      at('data-body-link="website"'),
      at('data-body-link="members"'),
      at('data-body-link="publishes"'),
    ];
    expect(order.every((i) => i >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(row).toContain("Website: ting.example");
    expect(row).toContain('href="https://www.ting.example/members"');
    expect(row).toContain("Its members, on its own site");
    expect(row).toContain("What it publishes");
  });

  it("leaves out a link the body has none for, and a second name that would repeat the first", () => {
    const html = render([bare]);
    expect(html).toContain("Statistics office");
    expect(html.match(/Testland Counts/g)).toHaveLength(1);
    expect(html).toContain('data-body-link="website"');
    expect(html).not.toContain('data-body-link="members"');
    expect(html).not.toContain('data-body-link="publishes"');
  });

  it("says it lists no people, and when the addresses were opened", () => {
    expect(render([full])).toContain("lists no people");
    expect(render([full])).toContain("Addresses opened on 2026-01-02.");
    expect(render([full, bare])).toContain("Addresses opened between 2026-01-02 and 2026-03-04.");
  });

  it("renders every recorded place's bodies, each with its website", () => {
    const places = [...new Set(PLACE_BODIES.map((b) => `${b.place.scheme}:${b.place.value}`))];
    expect(places.length).toBeGreaterThan(0);
    for (const ref of places) {
      const bodies = bodiesOfPlace([ref]);
      const html = render(bodies);
      for (const body of bodies) {
        expect(html, body.key).toContain(`data-body="${body.key}"`);
        expect(html, body.key).toContain(`href="${body.website.url}"`);
      }
      expect(html.match(/data-body-link="website"/g)).toHaveLength(bodies.length);
    }
  });
});
