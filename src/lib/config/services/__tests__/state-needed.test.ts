import { expect, it } from "vitest";
import { processById } from "@/lib/government/governments";
import { STATE_NEEDED } from "../state-needed";

it("answers only for dealings there are, and always by an article of law", () => {
  for (const [id, needed] of Object.entries(STATE_NEEDED)) {
    expect(processById(id), id).toBeTruthy();
    expect(needed.law.length, id).toBeGreaterThan(0);
  }
});
