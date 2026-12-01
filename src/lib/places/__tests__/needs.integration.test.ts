import { describe, expect, it } from "vitest";
import { db } from "@/lib/db/client";
import { placesConfig } from "@/lib/config/places";
import { findPlace } from "../paths";
import { causiusPlace } from "../needs";

const RUN = process.env.INTEGRATION === "1";

describe.skipIf(!RUN)("a place as Causius names it", () => {
  const at = async (path: string) => {
    const place = await findPlace(db, placesConfig, path);
    if (!place) throw new Error(`no place at ${path}`);
    return causiusPlace(db, place.id);
  };

  it("is the canton's code for a commune and for the canton itself", async () => {
    expect(await at("switzerland/zurich/bezirk-zurich/zurich")).toBe("CH-ZH");
    expect(await at("switzerland/zurich")).toBe("CH-ZH");
  });

  it("is the country's code for the country", async () => {
    expect(await at("switzerland")).toBe("CH");
  });
});
