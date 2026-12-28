import { expect, it } from "vitest";
import { placesConfig } from "@/lib/config/places";
import { GOVERNMENTS, processById } from "@/lib/government/governments";
import { EFFORT } from "../effort";

it("questions only dealings there are, and never asks for more than today", () => {
  expect(placesConfig).toBeTruthy();
  for (const [id, e] of Object.entries(EFFORT)) {
    expect(processById(id), id).toBeTruthy();
    expect(e.asked.length, id).toBeGreaterThan(0);
    for (const k of ["trips", "papers", "signatures"] as const)
      expect(e.could[k], `${id} ${k}`).toBeLessThanOrEqual(e.now[k]);
    // A proposal goes to a place whose law it is.
    expect(
      GOVERNMENTS.some((g) => g.path === e.in),
      id,
    ).toBe(true);
  }
});
