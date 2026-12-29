import { describe, expect, it } from "vitest";
import { isEntryPage } from "../entry-pages";

describe("the pages a reader is never turned away from", () => {
  it("are the front page, the towns and the phone's own pages, in every language", () => {
    const paths = ["/", "/de", "/zurich", "/ru/vaduz", "/yalta", "/menu", "/fr/government/mine"];
    for (const path of paths) expect(isEntryPage(path), path).toBe(true);
  });

  it("are not the pages drawn from the database", () => {
    for (const path of ["/law", "/change", "/de/places/ch", "/zurich/x", "/government/zurich"])
      expect(isEntryPage(path), path).toBe(false);
  });
});
