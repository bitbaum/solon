import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import { expect, it } from "vitest";
import en from "../../../../messages/en.json";
import { placeHero } from "../place-page-hero";

const render = (path: string | null) => {
  const t = createTranslator({ locale: "en", messages: en, namespace: "Places" });
  const hero = placeHero({
    keys: [],
    title: "Smallville",
    kicker: "Town",
    line: null,
    profile: null,
    law: [],
    above: [],
    path,
    t: t as never,
  });
  return renderToStaticMarkup(
    createElement(
      NextIntlClientProvider,
      { locale: "en", messages: en } as unknown as ComponentProps<typeof NextIntlClientProvider>,
      hero,
    ),
  );
};

it("gives any place at all the landing: the Earth, its name, the question and buttons", () => {
  const html = render(null);
  expect(html).toContain("earth-at-night");
  expect(html).toContain("Smallville");
  expect(html).toContain(en.Places.need);
  // Nothing is written out for it: its buttons ask the assistant.
  expect(html).toMatch(/<button[^>]*>My taxes<\/button>/);
});

it("opens the pages of the government a place lies in", () => {
  const html = render("switzerland/zurich/bezirk-zurich/zurich");
  expect(html).toContain('href="/zurich/for/help"');
  expect(html).toContain('href="/government/zurich"');
});
